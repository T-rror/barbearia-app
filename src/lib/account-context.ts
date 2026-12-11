export function ownsWorkspace(profile:any){return Array.isArray(profile?.memberships)&&profile.memberships.some(m=>m.role==="OWNER");}
export function bookingReturn(){
 if(typeof window==="undefined"||new URLSearchParams(window.location.search).get("retomar")!=="1")return "";
 const path=sessionStorage.getItem("tenantBookingReturn")||"";
 return /^\/b\/[a-z0-9]+(?:-[a-z0-9]+)*\/agendar$/.test(path)?path:"";
}
