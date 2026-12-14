import axios from 'axios';
export const api=axios.create({baseURL:import.meta.env.VITE_API_URL||'http://localhost:5000/api',withCredentials:true});
api.interceptors.request.use(config=>{const token=localStorage.getItem('dalo_token');if(token)config.headers.Authorization=`Bearer ${token}`;return config});
export const coursesApi={list:params=>api.get('/courses',{params}),get:id=>api.get(`/courses/${id}`),enroll:id=>api.post(`/courses/enrollment/${id}`)};
export const authApi={register:data=>api.post('/auth/register',data),login:data=>api.post('/auth/login',data),me:()=>api.get('/auth/me')};
