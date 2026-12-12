use std::sync::Arc;

use radixip_grpc_interceptor::GrpcWatchedRadixIpLayer;
use radixip_policy::ConfigWatcher;
use tonic::transport::Server;

#[tokio::main]
async fn main() -> Result<(), Box<dyn std::error::Error>> {
    let engine = Arc::new(radixip::new(radixip::RadixConfig::default()).await);
    let watcher = Arc::new(ConfigWatcher::new_with_engine(
        "policy.yaml",
        Some(engine.clone()),
    )?);
    let (_, health_service) = tonic_health::server::health_reporter();
    Server::builder()
        .layer(GrpcWatchedRadixIpLayer::new(watcher, engine))
        .add_service(health_service)
        .serve("127.0.0.1:50052".parse()?)
        .await?;
    Ok(())
}
