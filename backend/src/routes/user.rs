use rocket::serde::json::Json;
use rocket::State;
use serde::Serialize;
use sqlx::PgPool;
use rocket::request::{FromRequest, Outcome, Request};
use rocket::http::Status as HttpStatus;
use jsonwebtoken::{decode, DecodingKey, Validation};
use crate::routes::auth::Claims;
use crate::Status;

pub struct AuthenticatedUser {
    pub id: String,
}

#[rocket::async_trait]
impl<'r> FromRequest<'r> for AuthenticatedUser {
    type Error = ();

    async fn from_request(req: &'r Request<'_>) -> Outcome<Self, Self::Error> {
        let auth_header = req.headers().get_one("Authorization");
        
        if let Some(auth_str) = auth_header {
            if auth_str.starts_with("Bearer ") {
                let token = auth_str.trim_start_matches("Bearer ");
                let secret = std::env::var("JWT_SECRET").unwrap_or_else(|_| "super-secret-key".to_string());
                
                let token_data = decode::<Claims>(
                    token,
                    &DecodingKey::from_secret(secret.as_bytes()),
                    &Validation::default()
                );

                if let Ok(data) = token_data {
                    return Outcome::Success(AuthenticatedUser {
                        id: data.claims.sub,
                    });
                }
            }
        }
        
        Outcome::Error((HttpStatus::Unauthorized, ()))
    }
}

#[derive(Serialize)]
pub struct UserResponse {
    pub status: String,
    pub user: crate::models::user::User,
}

#[get("/me")]
pub async fn get_me(user: AuthenticatedUser, pool: &State<PgPool>) -> Result<Json<UserResponse>, Json<Status>> {
    let user_db = sqlx::query_as!(
        crate::models::user::User,
        r#"SELECT id, name, email, password, avatar, bio, "createdAt", "updatedAt" FROM "User" WHERE id = $1"#,
        user.id
    )
    .fetch_optional(pool.inner())
    .await
    .map_err(|_| Json(Status {
        status: "error".to_string(),
        message: "Database error".to_string(),
    }))?;

    match user_db {
        Some(u) => Ok(Json(UserResponse {
            status: "success".to_string(),
            user: u,
        })),
        None => Err(Json(Status {
            status: "error".to_string(),
            message: "User not found".to_string(),
        }))
    }
}

#[derive(serde::Deserialize)]
pub struct UpdateUserRequest {
    pub name: Option<String>,
    pub bio: Option<String>,
    pub avatar: Option<String>,
}

#[put("/me", format = "json", data = "<req>")]
pub async fn update_me(
    user: AuthenticatedUser,
    req: Json<UpdateUserRequest>,
    pool: &State<PgPool>,
) -> Result<Json<UserResponse>, Json<Status>> {
    let user_db = sqlx::query_as!(
        crate::models::user::User,
        r#"
        UPDATE "User"
        SET name = COALESCE($1, name),
            bio = COALESCE($2, bio),
            avatar = COALESCE($3, avatar),
            "updatedAt" = NOW()
        WHERE id = $4
        RETURNING id, name, email, password, avatar, bio, "createdAt", "updatedAt"
        "#,
        req.name,
        req.bio,
        req.avatar,
        user.id
    )
    .fetch_optional(pool.inner())
    .await
    .map_err(|_| Json(Status {
        status: "error".to_string(),
        message: "Database update error".to_string(),
    }))?;

    match user_db {
        Some(u) => Ok(Json(UserResponse {
            status: "success".to_string(),
            user: u,
        })),
        None => Err(Json(Status {
            status: "error".to_string(),
            message: "User not found or update failed".to_string(),
        }))
    }
}
