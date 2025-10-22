
import axios from 'axios';
import * as SecureStore from 'expo-secure-store';

const axiosInstance = axios.create({
  baseURL: process.env.EXPO_PUBLIC_API_URL,
  withCredentials: false, // Disable sending cookies
});

let isRefreshing = false;
let refreshSubscribers:(() => void)[] = [];
export const storeAccessToken = async (token: string) => {
  try {
    await SecureStore.setItemAsync("accessToken", token);
  } catch (error) {
    console.error("Error storing access token:", error);
  }
};

const getAccessToken = async (): Promise<string | null> => {
  try {
    const token = await SecureStore.getItemAsync("access_token");
    return token;
  } catch (error) {
    console.error("Error retrieving access token:", error);
    return null;
  }
};


export const removeAccessToken = async (): Promise<void> => {
  try {
    await SecureStore.deleteItemAsync("accessToken");
  } catch (error) {
    console.error("Error removing access token:", error);
  }
};

const handelLogout= ( )=> {
  
}

const subscribeTokenRefresh = (callback: () => void) => {
  refreshSubscribers.push(callback);
};

axiosInstance.interceptors.request.use(
  async (config) => {
    const token = await getAccessToken();
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  } 

)

axiosInstance.interceptors.response.use(
  (response) => {
    return response;
  },
  async (error) => {
    const originalRequest = error.config as CustomAxiosRequestConfig;

    const is401 = error.response && error.response.status === 401;
    const isRetry = originalRequest && originalRequest._retry;
    
    if (is401 && !isRetry) {
      originalRequest._retry = true;
      if (!isRefreshing) {
        isRefreshing = true;
        try {
          await removeAccessToken();
          refreshSubscribers.forEach((callback) => callback());
        } catch (error) {
          handelLogout();
        } finally {
          isRefreshing = false;
        }
      } else {
        return new Promise((resolve, reject) => {
          subscribeTokenRefresh(async () => {
            try {
              const token = await getAccessToken();
              if (token) {
                originalRequest.headers.Authorization = `Bearer ${token}`;
              }
              resolve(axiosInstance(originalRequest));
            } catch (err) {
              reject(err);
            }
          });
        });
      }
    }
    return Promise.reject(error);
  }
);

interface CustomAxiosRequestConfig extends axios.AxiosRequestConfig {
  _retry?: boolean;
}

export default axiosInstance;
    

