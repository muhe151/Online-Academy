import axios from 'axios';
import { API_URL } from './urls';
export const api=axios.create({baseURL:API_URL,withCredentials:true});
api.interceptors.request.use(config=>{const token=localStorage.getItem('dalo_token');if(token)config.headers.Authorization=`Bearer ${token}`;return config});
export const coursesApi={list:params=>api.get('/courses',{params}),get:id=>api.get(`/courses/${id}`),enroll:id=>api.post(`/courses/enrollment/${id}`)};
export const authApi={register:data=>api.post('/auth/register',data),login:data=>api.post('/auth/login',data),oauth:(provider,credential)=>api.post(`/auth/oauth/${provider}`,{credential}),me:()=>api.get('/auth/me')};
