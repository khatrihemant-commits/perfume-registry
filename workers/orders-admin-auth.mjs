/* Server-to-server admin credential check; NEVER used for public checkout. */
export async function authorizedOrdersAdmin(request,env){
 const expected=env.ORDERS_ADMIN_PASSWORD,provided=request.headers.get('X-Admin-Password');
 if(typeof expected!=='string'||!expected||typeof provided!=='string'||!provided||expected.length>1024||provided.length>1024)return false;
 const encoder=new TextEncoder(),[a,b]=await Promise.all([expected,provided].map(x=>crypto.subtle.digest('SHA-256',encoder.encode(x))));
 const left=new Uint8Array(a),right=new Uint8Array(b);let difference=0;
 for(let i=0;i<left.length;i++)difference|=left[i]^right[i];return difference===0;
}
