import apiClient from "./axios";
import type { LoginResponse, LoginModel } from "@/model/login.model"; 

export const login = (
    email: string,
    password: string,
    captchaId: string,
    captchaData: string,
): Promise<LoginModel> => {
    return apiClient
        .post<LoginResponse>("/auth/login", {
            email,
            password,
            captchaId,
            captchaData,
        })
        .then((response) => response.data.data);
}
