export interface PlcConfig {
  targetAmsNetId: string;
  targetAdsPort: number;
  routerAddress: string;
  routerTcpPort: number;
  localAmsNetId: string;
  timeoutDelay: number;
  localAdsPort: number;
}
