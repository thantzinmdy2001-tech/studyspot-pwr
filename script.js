const places=[{id:'reading',name:'Main Reading Room',building:'D-21',where:'Room 103',type:'Library',kind:'Quiet study',cap:32,free:20,address:'Plac Grunwaldzki 11',book:true},{id:'science',name:'Open Science Zone',building:'D-21',where:'First floor · Entrance A',type:'Study',kind:'Individual study',cap:32,free:12,address:'Plac Grunwaldzki 11',book:true},{id:'bazylia',name:'Bazylia Bar',building:'C-13',where:'Campus dining',type:'Cafeteria',kind:'Dining',cap:48,free:18,address:'Wybrzeże Wyspiańskiego 23-25',book:false},{id:'a1',name:'Main Building Cafeteria',building:'A-1',where:'Campus dining',type:'Cafeteria',kind:'Dining',cap:40,free:9,address:'Wybrzeże Wyspiańskiego 27',book:false},{id:'bistro',name:'Bazylia Bistro',building:'D-20',where:'Campus dining',type:'Cafeteria',kind:'Dining',cap:36,free:0,address:'Janiszewskiego 8',book:false},{id:'culture',name:'Student Culture Zone Canteen',building:'Student Culture Zone',where:'Campus dining',type:'Cafeteria',kind:'Dining',cap:64,free:34,address:'Hoene-Wrońskiego 10',book:false},{id:'group',name:'Collaborative Study Room',building:'Demo room',where:'Illustrative location',type:'Study',kind:'Group study',cap:8,free:6,address:null,book:true}];
const refs={campus:'https://pwr.edu.pl/en/university/campus-map',guide:'https://przewodnik.pwr.edu.pl/pl/',library:'https://biblioteka.pwr.edu.pl/kontakt/mapa-bibliotek-pwr',hours:'https://biblioteka.pwr.edu.pl/godziny-otwarcia',dining:'https://rekrutacja.pwr.edu.pl/en/for-foreigners/fee-paying-basis-of-studies-and-scholarship-holders/after-admission/practical-information-about-life-in-poland/life-in-wroclaw/',nchu:'https://space.lib.nchu.edu.tw/pwaspace/space'};
let page='Explore',filter='All',query='',selected=null,building='D-21',spaceId='reading',seat=null,bookings=[],reviews=[],date=new Date().toLocaleDateString('en-CA'),time='10:00',duration=2,updated='Sample availability';
const localDate=()=>{let d=new Date();return `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`};date=localDate();
const $=s=>document.querySelector(s),escapeHTML=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const link=(url,label)=>`<a href="${url}" target="_blank" rel="noopener noreferrer">${label} ↗</a>`;
const directions=p=>p.address?link('https://www.google.com/maps/search/?api=1&query='+encodeURIComponent(p.address+', Wrocław, Poland'),'Open street map'):'';
const active=p=>bookings.filter(b=>b.id===p.id&&b.status!=='Completed').length;
const free=p=>Math.max(0,p.free-active(p));
const state=p=>free(p)===0?'full':free(p)/p.cap<.3?'busy':'';
const badge=p=>free(p)===0?'Full':free(p)/p.cap<.3?'Busy':'Available';
const card=p=>`<article class="space"><div class="row spread"><span class="tag muted">${p.type}</span><span class="status ${state(p)}">${badge(p)}</span></div><h3>${p.name}</h3><small>${p.building} · ${p.where}</small><div class="meter ${state(p)}" aria-hidden="true"><span style="width:${100*(1-free(p)/p.cap)}%"></span></div><div class="row spread"><strong>${free(p)} of ${p.cap} seats free</strong><small>${p.kind}</small></div><div class="row" style="margin-top:16px"><button onclick="details('${p.id}')">Details</button>${p.book?`<button class="primary" onclick="choose('${p.id}')" ${free(p)===0?'disabled':''}>Select seat</button>`:''}</div></article>`;
function go(p){page=p;render();window.scrollTo({top:0,behavior:'smooth'})}
function choose(id){spaceId=id;seat=null;go('Library & seats')}
function details(id){let p=places.find(x=>x.id===id);$('#dialog').innerHTML=`<div class="row spread"><h2 style="margin:0">${p.name}</h2><button onclick="document.querySelector('dialog').close()">Close</button></div><p>${p.building} · ${p.where}</p><p><strong>${free(p)} seats available</strong> (simulated). ${p.book?'Reservations are for demonstration only.':'Dining seats are walk-in only in this concept.'}</p><div class="links">${directions(p)} ${p.type==='Cafeteria'?link(refs.dining,'PWr dining information'):link(refs.hours,'PWr library opening hours')}</div>${p.book?`<button class="primary" onclick="document.querySelector('dialog').close();choose('${p.id}')" ${free(p)===0?'disabled':''}>Choose a seat</button>`:''}`;$('#dialog').showModal()}
function refresh(){places.forEach(p=>p.free=Math.max(0,Math.min(p.cap,p.free+Math.floor(Math.random()*7)-3)));updated='Simulated update at '+new Date().toLocaleTimeString();render()}
function matches(){return places.filter(p=>(filter==='All'||p.type===filter)&&`${p.name} ${p.building} ${p.kind}`.toLowerCase().includes(query.toLowerCase()))}
function updateResults() {
  const results = matches();
  $('#results').innerHTML = results.map(card).join('') || '<p>No matching locations.</p>';
  $('#result-count').textContent = results.length;
}
function readingRoomPreview() {
  const room = places.find(place => place.id === "reading");
  const available = free(room);
  const cells = Array.from({length: room.cap}, (_, index) =>
    `<span class="preview-seat${index < room.cap - available ? " taken" : ""}"></span>`
  ).join("");
  return `<article class="room-preview">
    <div class="room-heading"><div><h2>${room.name}</h2><p>${room.building} · ${room.where}</p></div>
      <span class="room-count">${available} free</span></div>
    <div class="preview-plan" aria-hidden="true"><div class="preview-seats">${cells}</div></div>
    <div class="room-footer"><div class="room-legend"><span>Free</span><span>Occupied</span></div>
      <button class="primary" type="button" onclick="choose('reading')">View seat plan</button></div>
  </article>`;
}

function explore() {
  const studySeats = places.filter(place => place.book).reduce((total, place) => total + free(place), 0);
  const diningSeats = places.filter(place => !place.book).reduce((total, place) => total + free(place), 0);
  const filters = ["All", "Library", "Study", "Cafeteria"].map(type =>
    `<button type="button" aria-pressed="${filter === type}" class="${filter === type ? "active" : ""}" onclick="filter=\'${type}\';render()">${type}</button>`
  ).join("");
  return `<section class="hero explore-hero photo-hero" aria-labelledby="explore-title" style="${photoStyle()}">
    <div class="hero-copy"><p class="campus-label">Wrocław Tech · Campus services</p>
      <h1 id="explore-title">Find a study space</h1>
      <p>Search libraries, study rooms and cafeterias, or open a seat plan to see what’s free.</p>
    <dl class="availability"><div><dt>Free study seats</dt><dd>${studySeats}</dd></div>
      <div><dt>Free dining seats</dt><dd>${diningSeats}</dd></div></dl></div>
    ${readingRoomPreview()}
    ${photoCredit()}
  </section>
  <section class="explore-directory" aria-labelledby="directory-title">
    <div class="directory-toolbar">
      <label class="directory-search"><span class="sr">Search campus spaces</span>
        <input type="search" placeholder="Search by building or space name" value="${escapeHTML(query)}" oninput="query=this.value;updateResults()">
      </label>
      <div class="directory-filters" role="group" aria-label="Filter by space type">${filters}</div>
    </div>
    <div class="directory-heading"><h2 id="directory-title">Campus spaces <span id="result-count">${matches().length}</span></h2>
      <div class="directory-update"><small>${updated}</small><button type="button" onclick="refresh()">Refresh availability</button></div>
    </div>
    <div id="results" class="grid">${matches().map(card).join("") || "<p>No matching locations.</p>"}</div>
  </section>`;
}
function campus(){let ps=places.filter(p=>p.building===building);return `<h1>Campus map</h1><p class="muted">Explore PWr buildings and find a suitable space.</p><div class="layout"><section class="panel"><div class="row spread"><strong>Campus directory</strong><small>Not to scale · not a geographic map</small></div><div class="mapgrid">${[...new Set(places.filter(p=>p.address).map(p=>p.building))].map(b=>`<button class="${building===b?'active':''}" onclick="building='${b}';render()"><strong>${b}</strong><small>${b==='D-21'?'Library & study':'Dining'}</small></button>`).join('')}</div><p class="links">${link(refs.campus,'Open official interactive campus map')} ${link(refs.guide,'Official indoor building guide')}</p></section><section><h3>${building} · Spaces</h3><div class="grid">${ps.map(card).join('')}</div><p>${ps[0]?directions(ps[0]):''}</p></section></div>`}
function bookpage(){let p=places.find(x=>x.id===spaceId);let n=p.cap;let occ=Math.max(0,n-p.free);let occupied=new Set(Array.from({length:occ},(_,i)=>i+1));let conflicts=bookings.filter(b=>b.id===p.id&&b.date===date&&b.status!=='Completed'&&timeOverlap(b)).map(b=>b.seat);return `<h1>Library maps & seat reservations</h1><p class="links">${link(refs.library,'Official library map')} ${link(refs.guide,'Official building floor plans')} ${link(refs.hours,'Library opening hours')}</p><div class="layout"><section class="panel"><label>Choose a study area<select onchange="spaceId=this.value;seat=null;render()">${places.filter(x=>x.book).map(x=>`<option value="${x.id}" ${x.id===spaceId?'selected':''}>${x.name} · ${x.building}</option>`).join('')}</select></label><h3>${p.building} · ${p.where}</h3><small>Illustrative seat layout, not the actual floor plan</small><div class="floor center"><small>WINDOWS / STUDY DESKS</small><div class="seats">${Array.from({length:n},(_,i)=>i+1).map(i=>`<button aria-label="Seat ${i}" class="${seat===i?'selected':''}" ${occupied.has(i)||conflicts.includes(i)?'disabled':''} onclick="seat=${i};render()">${String(i).padStart(2,'0')}</button>`).join('')}</div><small>ENTRANCE</small></div><p><span style="color:#176b4d">■ Available / selected</span> · <span class="muted">■ Occupied</span></p></section><section class="panel"><h3>Reservation details</h3><label>Date<input type="date" min="${localDate()}" value="${date}" onchange="date=this.value;seat=null;render()"></label><br><label>Start time<input type="time" value="${time}" onchange="time=this.value;seat=null;render()"></label><br><label>Duration<select onchange="duration=Number(this.value);seat=null;render()">${[1,2,3,4].map(i=>`<option ${duration===i?'selected':''} value="${i}">${i} hour${i>1?'s':''}</option>`).join('')}</select></label><h3>${seat?'Selected seat '+seat:'Choose a seat on the map'}</h3><button class="primary" onclick="reserve()" ${seat===null?'disabled':''}>Confirm demo reservation</button><p class="muted">Demo booking window: 08:00–20:00. No actual PWr reservation is made.</p></section></div>`}
function mins(t){let [h,m]=t.split(':').map(Number);return h*60+m}
function timeOverlap(b){return mins(time)<mins(b.time)+b.duration*60&&mins(b.time)<mins(time)+duration*60}
function reserve(){let p=places.find(x=>x.id===spaceId);if(!date||date<localDate()||!time||mins(time)<480||mins(time)+duration*60>1200){alert('Choose a date and time within the demo booking window.');return}if(!seat||seat<=p.cap-p.free||bookings.some(b=>b.id===p.id&&b.seat===seat&&b.date===date&&b.status!=='Completed'&&timeOverlap(b))){alert('This seat is unavailable.');return}bookings.push({key:Date.now(),id:spaceId,seat,date,time,duration,status:'Reserved'});seat=null;go('My bookings')}
function mybook(){return `<h1>My reservations</h1><div class="grid">${bookings.length?bookings.map(b=>{let p=places.find(x=>x.id===b.id);return `<section class="panel"><div class="row spread"><span class="tag">${b.status}</span><small>Demo #${String(b.key).slice(-6)}</small></div><h3>${p.name}</h3><p>${p.building} · Seat ${b.seat}<br>${b.date} · ${b.time} · ${b.duration} h</p><div class="row">${b.status==='Reserved'?`<button class="primary" onclick="change(${b.key},'Checked in')">Demo check-in</button>`:b.status==='Checked in'?`<button class="primary" onclick="change(${b.key},'Completed')">Check out</button>`:''}${b.status!=='Completed'?`<button onclick="cancel(${b.key})">Cancel / release</button>`:''}</div></section>`}).join(''):'<section class="panel">No reservations yet. <button onclick="go(\'Library & seats\')">Find a seat</button></section>'}</div>`}
function change(k,s){bookings.find(b=>b.key===k).status=s;render()}function cancel(k){bookings=bookings.filter(b=>b.key!==k);render()}
function dining(){return `<div class="row spread"><h1>Cafeteria spaces</h1><button onclick="refresh()">Refresh demo availability</button></div><p>Find a place to eat between lectures. Dining seats are walk-in only; no booking is required in this prototype.</p><p class="links">${link(refs.dining,'Official PWr dining information')}</p><div class="grid">${places.filter(p=>p.type==='Cafeteria').map(card).join('')}</div>`}
function feedback(){return `<h1>Student feedback</h1><div class="layout"><form class="panel" onsubmit="submitReview(event)"><label>Location<select id="reviewPlace">${places.map(p=>`<option value="${p.id}">${p.name}</option>`).join('')}</select></label><br><label>Rating<select id="rating">${[5,4,3,2,1].map(n=>`<option>${n}</option>`).join('')}</select></label><br><label>Comment<textarea id="comment" rows="4" required maxlength="500" placeholder="Tell us about noise, cleanliness or seating."></textarea></label><br><button class="primary" type="submit">Submit demo feedback</button></form><div class="panel"><h3>Recent feedback</h3>${reviews.map(r=>`<div class="feedback"><strong>${places.find(p=>p.id===r.id).name} · ${r.rating}/5</strong><p>${escapeHTML(r.comment)}</p></div>`).join('')||'<p class="muted">No feedback yet.</p>'}</div></div>`}
function submitReview(e){e.preventDefault();reviews.unshift({id:$('#reviewPlace').value,rating:$('#rating').value,comment:$('#comment').value});render()}
const campusPhotos = [
  {
    "place": "Main Building A-1",
    "author": "Beata Zdyb",
    "license": "CC BY-SA 3.0 PL",
    "terms": "https://creativecommons.org/licenses/by-sa/3.0/pl/deed.en",
    "image": "https://upload.wikimedia.org/wikipedia/commons/f/ff/Politechnika_Wroclawska_-_budynek_glowny.jpg",
    "source": "https://commons.wikimedia.org/wiki/File:Politechnika_Wroclawska_-_budynek_glowny.jpg"
  },
  {
    "place": "Building C-13",
    "author": "Maciek Krol",
    "license": "CC BY 2.0",
    "terms": "https://creativecommons.org/licenses/by/2.0/",
    "image": "https://upload.wikimedia.org/wikipedia/commons/2/2b/Wroc%C5%82aw_University_of_Technology%2C_C-13_building.jpg",
    "source": "https://commons.wikimedia.org/wiki/File:Wroc%C5%82aw_University_of_Technology,_C-13_building.jpg"
  },
  {
    "place": "Faculty of Architecture",
    "author": "(GRAD)",
    "license": "CC BY-SA 3.0",
    "terms": "https://creativecommons.org/licenses/by-sa/3.0/",
    "image": "https://upload.wikimedia.org/wikipedia/commons/2/24/Main_Building_of_Faculty_of_Architecture_of_Politechnika_Wroc%C5%82awska_%28Poland%2C_February_2013%29.jpg",
    "source": "https://commons.wikimedia.org/wiki/File:Main_Building_of_Faculty_of_Architecture_of_Politechnika_Wroc%C5%82awska_(Poland,_February_2013).jpg"
  }
];
const photoByPage = {"Explore":0,"Campus map":2,"Library & seats":0,"Cafeterias":1,"My bookings":2,"Feedback":1};
function campusPhoto() { return campusPhotos[photoByPage[page]]; }
function photoStyle() { return `--campus-photo: url('${campusPhoto().image}')`; }
function photoCredit() {
  const photo = campusPhoto();
  return `<small class="photo-credit">${photo.place} · <a href="${photo.source}">${photo.author}</a> · <a href="${photo.terms}">${photo.license}</a> · cropped to fit</small>`;
}
function campusPhotoBanner() {
  return page === "Explore" ? "" : `<div class="campus-photo-banner" style="${photoStyle()}">${photoCredit()}</div>`;
}

function render(){$('#nav').innerHTML=['Explore','Campus map','Library & seats','Cafeterias','My bookings','Feedback'].map(n=>`<button class="${n===page?'active':''}" onclick="go('${n}')">${n}${n==='My bookings'?' ('+bookings.filter(b=>b.status!=='Completed').length+')':''}</button>`).join('');$('#main').innerHTML='<div class="notice"><strong>Class prototype</strong> · Availability, reservations and feedback are simulated.</div>'+campusPhotoBanner()+({'Explore':explore,'Campus map':campus,'Library & seats':bookpage,'Cafeterias':dining,'My bookings':mybook,'Feedback':feedback}[page])()+'<details class="panel" style="margin-top:22px"><summary>Project references & limitations</summary><p class="links">'+link(refs.campus,'PWr campus map')+link(refs.library,'PWr library map')+link(refs.guide,'PWr digital guide')+link(refs.dining,'PWr dining directory')+link(refs.nchu,'NCHU reservation reference')+'</p><small>Locations use public university information; capacities, example study room, seat layouts and occupancy are fictional. Map directory is schematic. Data is session-only. No real authentication, QR scanning, reservation or live campus integration.</small></details>'}
render();
