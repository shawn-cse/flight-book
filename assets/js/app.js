const $=(s,c=document)=>c.querySelector(s);
const $$=(s,c=document)=>[...c.querySelectorAll(s)];
const store= {
  get(k,f) {
    try {
      return JSON.parse(localStorage.getItem(k))??f
    }
    catch {
      return f
    }
  }, set(k,v) {
    localStorage.setItem(k,JSON.stringify(v))
  }
};
const money=(n)=>new Intl.NumberFormat('en-US', {
  style:'currency',currency:'USD',maximumFractionDigits:0
}).format(Number(n)||0);
function toast(msg) {
  const el=$('#toast');
  if(!el)return;
  el.textContent=msg;
  el.classList.add('show');
  clearTimeout(window.__toast);
  window.__toast=setTimeout(()=>el.classList.remove('show'),2300)
}
$('#menuBtn')?.addEventListener('click',()=>document.body.classList.toggle('menu-open'));
$$('.nav a').forEach(a=>a.addEventListener('click',()=>document.body.classList.remove('menu-open')));
function esc(v='') {
  return String(v).replace(/[&<>'"]/g,c=>( {
    '&':'&amp;','<':'&lt;','>':'&gt;',"'":'&#39;','"':'&quot;'
  }
  [c]))
}
function downloadText(name,text,type='text/plain') {
  const a=document.createElement('a');
  a.href=URL.createObjectURL(new Blob([text], {
    type
  }));
  a.download=name;
  a.click();
  URL.revokeObjectURL(a.href)
}
const flights=[['SkyAsia','Singapore','Dhaka','08:20','10:45',420],['Bengal Air','Singapore','Dhaka','15:10','17:40',395],['Nordic Connect','Dhaka','Copenhagen','03:30','11:50',780],['EuroSky','Copenhagen','Singapore','12:15','06:50',890],['Gulf Wings','Dubai','Dhaka','09:00','14:45',330],['Meridian Air','Singapore','Dubai','22:10','01:40',510]];
const bkey='flightbook_bookings';
let bookings=store.get(bkey,[]);
$('#departDate').value=new Date(Date.now()+86400000*14).toISOString().slice(0,10);
function renderFlights() {
  const from=$('#fromCity').value, to=$('#toCity').value, ps=+$('#passengers').value;
  const found=flights.filter(f=>f[1]===from&&f[2]===to);
  $('#flightResults').innerHTML=found.map((f,i)=>`<article class="card flight-card"><div><span class="pill">${f[0]}</span><div class="flight-time">${f[3]}</div><small>${f[1]}</small></div><div class="flight-route"></div><div><div class="flight-time">${f[4]}</div><small>${f[2]}</small></div><div class="center"><strong>${money(f[5]*ps)}</strong><small class="muted block">${ps} passenger(s)</small><button class="btn btn-primary btn-sm" data-select="${flights.indexOf(f)}">Select</button></div></article>`).join('')||'<article class="card empty">No direct demo flights for this route. Try Singapore → Dhaka.</article>'
}
function renderBookings() {
  const total=bookings.reduce((s,b)=>s+b.passengers,0);
  $('#bookingCount').textContent=bookings.length;
  $('#travellerCount').textContent=total;
  $('#nextTrip').textContent=bookings[0]?.to||'—';
  $('#bookingList').innerHTML=bookings.slice(0,5).map(b=>`<div class="list-item"><div><strong>${esc(b.name)}</strong><small>${b.from} → ${b.to} · ${b.date}</small></div><span class="pill success">Confirmed</span></div>`).join('')||'<div class="empty">No bookings yet.</div>';
  store.set(bkey,bookings)
}
$('#flightSearch').onsubmit=e=> {
  e.preventDefault();
  renderFlights()
};
$('#flightResults').onclick=e=> {
  const idx=e.target.dataset.select;
  if(idx!==undefined) {
    const f=flights[idx], ps=+$('#passengers').value;
    $('#selectedFlight').value=idx;
    $('#bookingChoice').textContent=`${f[0]} · ${f[1]} to ${f[2]} · ${money(f[5]*ps)}`;
    document.querySelector('#reports').scrollIntoView( {
      behavior:'smooth'
    })
  }
};
$('#bookingForm').onsubmit=e=> {
  e.preventDefault();
  const idx=$('#selectedFlight').value;
  if(idx==='') {
    toast('Select a flight first');
    return
  }
  const f=flights[idx];
  bookings.unshift( {
    id:Date.now(),name:$('#passengerName').value.trim(),email:$('#passengerEmail').value,from:f[1],to:f[2],date:$('#departDate').value,passengers:+$('#passengers').value,airline:f[0]
  });
  e.currentTarget.reset();
  $('#selectedFlight').value='';
  $('#bookingChoice').textContent='Booking confirmed and saved locally.';
  renderBookings();
  toast('Booking confirmed')
};
renderFlights();
renderBookings();
