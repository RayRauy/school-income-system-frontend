import type { CaptchaResponse } from "../model/captcha.model";
import apiClient from "./axios";

export function getCaptcha(){
  return apiClient.get<CaptchaResponse>('/captcha');
}