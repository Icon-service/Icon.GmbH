import {planer,schluessel} from './kern.mjs';import daten from './app-daten.mjs';
let f=null;
// until the key is entered at Netlify, the previous page with one shared password stays available
const bisher=async req=>{const h={'cache-control':'no-store','x-robots-tag':'noindex, nofollow'};if(new URL(req.url).pathname!=='/planer/')return new Response(null,{status:302,headers:{...h,location:'/planer/'}});return new Response((await import('./bisher.mjs')).default,{headers:{...h,'content-type':'text/html; charset=utf-8'}})};
export default async(req,context)=>{const roh=schluessel(process.env.PLANER_SCHLUESSEL);if(!roh)return bisher(req);f??=planer({roh,daten});return f(req,context.ip||'')};
export const config={path:['/planer','/planer/*']};
