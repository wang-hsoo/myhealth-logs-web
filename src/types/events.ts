export type ClientEventKind =
  | "crash"
  | "api_error"
  | "api_timeout"
  | "sync_failure"
  | "native_error"
  | "state_anomaly";

export type EnrichedClientEvent = {
  id: string;
  occurred_at: string;
  kind: ClientEventKind;
  severity: string;
  fingerprint: string;
  screen: string | null;
  feature: string | null;
  action: string | null;
  message: string;
  server_code: string | null;
  error_code: string | null;
  http_method: string | null;
  http_url: string | null;
  http_path: string | null;
  http_status: number | null;
  duration_ms: number | null;
  request_body: unknown;
  response_body: unknown;
  app_state: string | null;
  network_type: string | null;
  is_connected: boolean | null;
  os: string | null;
  os_version: string | null;
  app_version: string | null;
  build_number: string | null;
  device_brand: string | null;
  device_model: string | null;
  environment: string | null;
  build_type: string | null;
  user_id: string | null;
  session_id: string;
  device_id: string;
};

export type ApiErrorSummary = {
  os: string | null;
  os_version: string | null;
  app_version: string | null;
  http_path: string | null;
  server_code: string | null;
  http_status: number | null;
  error_count: number;
  last_seen_at: string;
};
