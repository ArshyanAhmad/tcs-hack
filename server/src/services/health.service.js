export const getHealthStatus = () => {
  return {
    status: 'healthy',
    uptime: Math.floor(process.uptime()),
    timestamp: new Date().toISOString(),
  };
};
