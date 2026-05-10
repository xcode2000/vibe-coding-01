#[macro_use] extern crate rocket;

use rocket::{fairing::AdHoc, Build, Rocket};
use rocket::serde::json::Json;
use serde::Serialize;
use sqlx::postgres::PgPoolOptions;
use sqlx::PgPool;
use dotenvy::dotenv;
use std::env;

mod routes;
mod models;

#[derive(Serialize)]
struct Status {
    status: String,
    message: String,
}

#[get("/health")]
fn health() -> Json<Status> {
    Json(Status {
        status: "ok".to_string(),
        message: "Rocket server is running".to_string(),
    })
}

use rocket::fairing::{Fairing, Info, Kind};
use rocket::http::Header;
use rocket::{Request, Response};

pub struct Cors;

#[rocket::async_trait]
impl Fairing for Cors {
    fn info(&self) -> Info {
        Info {
            name: "Add CORS headers to responses",
            kind: Kind::Response
        }
    }

    async fn on_response<'r>(&self, _request: &'r Request<'_>, response: &mut Response<'r>) {
        response.set_header(Header::new("Access-Control-Allow-Origin", "http://localhost:3000"));
        response.set_header(Header::new("Access-Control-Allow-Methods", "POST, GET, PATCH, OPTIONS"));
        response.set_header(Header::new("Access-Control-Allow-Headers", "*"));
        response.set_header(Header::new("Access-Control-Allow-Credentials", "true"));
    }
}

#[options("/<_..>")]
fn all_options() {
    // Nothing to do, the CORS fairing will add the headers
}

async fn run_db_migrations(rocket: Rocket<Build>) -> Rocket<Build> {
    rocket
}

#[launch]
async fn rocket() -> _ {
    dotenv().ok();
    
    let db_url = env::var("DATABASE_URL").expect("DATABASE_URL must be set");
    let pool = PgPoolOptions::new()
        .max_connections(5)
        .connect(&db_url)
        .await
        .expect("Failed to connect to database");

    rocket::build()
        .manage(pool)
        .attach(Cors)
        .attach(AdHoc::on_ignite("Database setup", run_db_migrations))
        .mount("/", routes![all_options])
        .mount("/api", routes![health])
        .mount("/api/auth", routes![routes::auth::register, routes::auth::login])
        .mount("/api/user", routes![routes::user::get_me, routes::user::update_me])
}
