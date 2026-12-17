/** Phản hồi health chỉ kiểm tra tiến trình API, chưa kiểm tra database. */
export interface HealthResponse {
  status: 'ok';
  service: 'music-api';
}
