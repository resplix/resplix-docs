use std::{convert::Infallible, net::SocketAddr, sync::Arc};

use http::{Request, Response};
use radixip_policy::ConfigWatcher;
use radixip_tower::TowerWatchedRadixIpLayer;
use tower::{service_fn, ServiceBuilder, ServiceExt};

#[tokio::main]
async fn main() -> Result<(), Box<dyn std::error::Error>> {
    let engine = Arc::new(radixip::new(radixip::RadixConfig::default()).await);
    let watcher = Arc::new(ConfigWatcher::new_with_engine(
        "policy.yaml",
        Some(engine.clone()),
    )?);
    let service = ServiceBuilder::new()
        .layer(TowerWatchedRadixIpLayer::new(watcher, engine))
        .service(service_fn(|_: Request<axum::body::Body>| async {
            Ok::<_, Infallible>(Response::new(axum::body::Body::from("hello\n")))
        }));
    let mut request = Request::get("/hello").body(axum::body::Body::empty())?;
    request
        .extensions_mut()
        .insert("127.0.0.1:50000".parse::<SocketAddr>()?);
    let response = service.oneshot(request).await?;
    println!("{}", response.status());
    Ok(())
}
