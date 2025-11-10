export const environment = {
  production: false,
  // API Gateway - puerto correcto según docker-compose.yml y application.yml
  apiGatewayUrl: 'http://localhost:8090',
  // Servicios directos (para desarrollo, opcional)
  authServiceUrl: 'http://localhost:8081',
  projectServiceUrl: 'http://localhost:8082',
  enableDebug: true
};

