use std::sync::Arc;

use actix_web::{web, App, HttpServer};
use radixip_actix::ActixWatchedRadixIpMiddleware;
use radixip_policy::ConfigWatcher;

#[actix_web::main]
async fn main() -> Result<(), Box<dyn std::error::Error>> {
    let engine = Arc::new(radixip::new(radixip::RadixConfig::default()).await);
    let watcher = Arc::new(ConfigWatcher::new_with_engine(
        "policy.yaml",
        Some(engine.clone()),
    )?);
    HttpServer::new(move || {
        App::new()
            .wrap(ActixWatchedRadixIpMiddleware::new(
                watcher.clone(),
                engine.clone(),
            ))
            .route("/hello", web::get().to(|| async { "hello\n" }))
    })
    .bind(("127.0.0.1", 8080))?
    .run()
    .await?;
    Ok(())
}
