const json = (data, status = 200) => new Response(JSON.stringify(data), {status, headers: {"content-type":"application/json; charset=utf-8","cache-control":"no-store","x-content-type-options":"nosniff"}});
const hex = (bytes) => [...new Uint8Array(bytes)].map((b) => b.toString(16).padStart(2,"0")).join("");
const equalHex = (a,b) => { if(typeof a!=="string"||typeof b!=="string"||a.length!==b.length)return false; let diff=0; for(let i=0;i<a.length;i++)diff|=a.charCodeAt(i)^b.charCodeAt(i); return diff===0; };
async function verifyTelegramLogin(payload,botToken,nowSeconds) {
 if(!payload||typeof payload!=="object"||Array.isArray(payload))return null;
 const suppliedHash=payload.hash;
 if(typeof suppliedHash!=="string"||!/^[a-f0-9]{64}$/i.test(suppliedHash))return null;
 const authDate=Number(payload.auth_date), userId=Number(payload.id);
 if(!Number.isSafeInteger(authDate)||!Number.isSafeInteger(userId)||userId<=0)return null;
 if(authDate>nowSeconds+30||nowSeconds-authDate>86400)return null;
 const entries=Object.entries(payload).filter(([key,value])=>key!=="hash"&&value!==undefined&&value!==null).map(([key,value])=>[key,String(value)]).sort(([a],[b])=>a.localeCompare(b));
 const checkString=entries.map(([key,value])=>key+"="+value).join("\n");
 const encoder=new TextEncoder();
 const secret=await crypto.subtle.digest("SHA-256",encoder.encode(botToken));
 const key=await crypto.subtle.importKey("raw",secret,{name:"HMAC",hash:"SHA-256"},false,["sign"]);
 const signature=await crypto.subtle.sign("HMAC",key,encoder.encode(checkString));
 return equalHex(hex(signature),suppliedHash.toLowerCase())?userId:null;
}
export default {
 async fetch(request,env) {
  const url=new URL(request.url);
  if(request.method==="GET"&&url.pathname==="/health")return json({service:"NEX",status:"ok",premium_entitlements:"telegram_login_verification_ready"});
  if(request.method==="POST"&&url.pathname==="/v1/auth/telegram") {
   if(!env.TELEGRAM_BOT_TOKEN||!env.NEX_PREMIUM_USER_IDS)return json({error:"server_not_configured"},503);
   let payload; try{payload=await request.json();}catch{return json({error:"invalid_json"},400);}
   const userId=await verifyTelegramLogin(payload,env.TELEGRAM_BOT_TOKEN,Math.floor(Date.now()/1000));
   if(!userId)return json({error:"telegram_identity_verification_failed"},401);
   const allowedIds=new Set(env.NEX_PREMIUM_USER_IDS.split(",").map(v=>v.trim()).filter(Boolean));
   return json({authenticated:true,telegram_user_id:userId,nex_premium:allowedIds.has(String(userId)),source:"nex_entitlement"});
  }
  return json({error:"not_found"},404);
 }
};
