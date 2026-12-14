(()=>{const f=document.getElementById('contactForm');if(!f)return;const m=document.getElementById('cfMsg'),b=f.querySelector('button');
f.addEventListener('submit',async e=>{e.preventDefault();if(!f.reportValidity())return;b.disabled=true;m.textContent='Enviando…';
try{const r=await fetch('../api/contact',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(Object.fromEntries(new FormData(f)))});
if(r.ok){f.reset();m.textContent='Mensaje enviado. Gracias por escribirnos.'}else if(r.status===503)m.textContent='El formulario aún no está activo. El servicio de correo no está configurado y el mensaje no se ha enviado.';else if(r.status===429)m.textContent='Has enviado varios mensajes seguidos. Inténtalo más tarde.';else m.textContent='No se pudo enviar. Revisa los datos o escríbenos por email.'}
catch(x){m.textContent='Sin conexión. Inténtalo de nuevo.'}b.disabled=false})})();
