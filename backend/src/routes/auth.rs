use rocket::serde::{json::Json, Deserialize, Serialize};
use rocket::State;
use sqlx::PgPool;
use bcrypt::{hash, DEFAULT_COST};
use uuid::Uuid;
use crate::Status;

#[derive(Deserialize)]
pub struct RegisterRequest {
    pub name: String,
    pub email: String,
    pub password: String,
}

#[post("/register", format = "json", data = "<req>")]
pub async fn register(req: Json<RegisterRequest>, pool: &State<PgPool>) -> Result<Json<Status>, Json<Status>> {
    let existing = sqlx::query!(
        r#"SELECT id FROM "User" WHERE email = $1"#,
        req.email
    )
    .fetch_optional(pool.inner())
    .await
    .map_err(|_| Json(Status {
        status: "error".to_string(),
        message: "Database error".to_string(),
    }))?;

    if existing.is_some() {
        return Err(Json(Status {
            status: "error".to_string(),
            message: "Email already registered".to_string(),
        }));
    }

    let hashed_password = hash(&req.password, DEFAULT_COST).map_err(|_| {
        Json(Status {
            status: "error".to_string(),
            message: "Failed to hash password".to_string(),
        })
    })?;

    let id = Uuid::new_v4().to_string();

    sqlx::query!(
        r#"
        INSERT INTO "User" (id, name, email, password, "updatedAt")
        VALUES ($1, $2, $3, $4, NOW())
        "#,
        id,
        req.name,
        req.email,
        hashed_password
    )
    .execute(pool.inner())
    .await
    .map_err(|_| Json(Status {
        status: "error".to_string(),
        message: "Failed to create user".to_string(),
    }))?;

    Ok(Json(Status {
        status: "success".to_string(),
        message: "User created successfully".to_string(),
    }))
}

#[derive(Deserialize)]
pub struct LoginRequest {
    pub email: String,
    pub password: String,
}

#[derive(Serialize)]
pub struct LoginResponse {
    pub status: String,
    pub token: String,
    pub user: crate::models::user::User,
}

#[derive(Serialize, Deserialize)]
pub struct Claims {
    pub sub: String,
    pub exp: usize,
}

#[post("/login", format = "json", data = "<req>")]
pub async fn login(req: Json<LoginRequest>, pool: &State<PgPool>) -> Result<Json<LoginResponse>, Json<Status>> {
    let user = sqlx::query_as!(
        crate::models::user::User,
        r#"SELECT id, name, email, password, avatar, bio, "createdAt", "updatedAt" FROM "User" WHERE email = $1"#,
        req.email
    )
    .fetch_optional(pool.inner())
    .await
    .map_err(|_| Json(Status {
        status: "error".to_string(),
        message: "Database error".to_string(),
    }))?;

    let user = match user {
        Some(u) => u,
        None => return Err(Json(Status {
            status: "error".to_string(),
            message: "Invalid credentials".to_string(),
        })),
    };

    if bcrypt::verify(&req.password, &user.password).unwrap_or(false) {
        let expiration = chrono::Utc::now()
            .checked_add_signed(chrono::Duration::hours(24))
            .expect("valid timestamp")
            .timestamp() as usize;

        let claims = Claims {
            sub: user.id.clone(),
            exp: expiration,
        };

        let secret = std::env::var("JWT_SECRET").unwrap_or_else(|_| "super-secret-key".to_string());
        let token = jsonwebtoken::encode(
            &jsonwebtoken::Header::default(),
            &claims,
            &jsonwebtoken::EncodingKey::from_secret(secret.as_bytes()),
        )
        .map_err(|_| Json(Status {
            status: "error".to_string(),
            message: "Token creation error".to_string(),
        }))?;

        Ok(Json(LoginResponse {
            status: "success".to_string(),
            token,
            user,
        }))
    } else {
        Err(Json(Status {
            status: "error".to_string(),
            message: "Invalid credentials".to_string(),
        }))
    }
}
