use std::{net::SocketAddr, sync::Arc};

use axum::{routing::get, Router};
use radixip_axum::AxumWatchedRadixIpLayer;
use radixip_policy::ConfigWatcher;

#[tokio::main]
async fn main() -> Result<(), Box<dyn std::error::Error>> {
    let engine = Arc::new(radixip::new(radixip::RadixConfig::default()).await);
    let watcher = Arc::new(ConfigWatcher::new_with_engine(
        "policy.yaml",
        Some(engine.clone()),
    )?);
    let app = Router::new()
        .route("/hello", get(|| async { "hello\n" }))
        .layer(AxumWatchedRadixIpLayer::new(watcher, engine));
    let listener = tokio::net::TcpListener::bind("127.0.0.1:8080").await?;
    axum::serve(
        listener,
        app.into_make_service_with_connect_info::<SocketAddr>(),
    )
    .await?;
    Ok(())
}
