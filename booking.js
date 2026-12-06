// Native Direct Booking Widget (CORS cookie-free fetch -> 100% immune to Google multi-account iframe block)
(()=>{
  const EXEC_URL='https://script.google.com/macros/s/AKfycbxNqapqTLu-HDpoEVVsLsbQmxr3vdzclePHPb6-tbaVRfmaKRtfKzg_bSKIdb9oMdPZ/exec';
  const host=document.getElementById('nv11-native-booking');
  const iframe=document.getElementById('nv11-booking');
  const fallbackNote=document.getElementById('nv11-iframe-fallback');
  if(!host)return;

  const track=(name,params={})=>{if(typeof window.gtag==='function')window.gtag('event',name,params)};
  const yen=v=>'¥'+Number(v||0).toLocaleString('ja-JP');
  const ymd=d=>d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0');
  const toDate=t=>new Date(Number(t.slice(0,4)),Number(t.slice(5,7))-1,Number(t.slice(8,10)));
  const nextDay=t=>{const d=toDate(t);d.setDate(d.getDate()+1);return ymd(d)};
  const shiftMonth=(m,delta)=>{const d=new Date(Number(m.slice(0,4)),Number(m.slice(5,7))-1+delta,1);return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')};

  const TEXT={
    ja:{
      notice:'こちらは予約リクエストフォームです。カレンダーで泊まりたい日を1タップすると1泊料金を自動計算します（送信時点では予約確定・課金されません）。',
      foot:'空室日を1回クリックで1泊（翌日チェックアウト）が自動選択されます。連泊の場合はそのままチェックアウト日をクリックしてください。表示価格は1泊・5名までの宿泊料金（税込／清掃料3,000円別途）です。',
      avail:'空室',booked:'予約済',closed:'受付停止',notBookable:'受付対象外',out:'－',
      loading:'空室状況を読み込んでいます…',
      checkIn:'チェックイン',checkOut:'チェックアウト',adults:'大人',children:'子ども',
      maxHint:'子どもを含む合計11名まで（5名まで基本料金）',
      quoteBtn:'空室・料金を確認',checking:'確認中…',
      suggestTitle:'近くの空室日（クリックですぐ料金確認）',
      accom:'宿泊料金',extra:'追加人数料金',clean:'清掃料金',total:'合計（税込）',
      best:'✓ 公式サイト最安値',
      guestTitle:'予約者情報',name:'代表者氏名',kana:'フリガナ（任意）',email:'メールアドレス',phone:'電話番号',
      addr:'住所',addrPh:'例：愛知県名古屋市（都道府県・市区町村まででも可）',
      arrival:'到着予定時刻（任意）',msg:'連絡事項（任意）',
      agree:'キャンセルポリシー・利用規則・個人情報の取扱いに同意します。',
      submit:'予約をリクエストする',sending:'送信中…',
      hint1:'空室確認後（通常1時間以内に返信）、受付可能な場合はStripeのお支払いURLをメールでお送りします。お支払い完了をもって予約確定となります。',
      hint2:'※旅館業正式許可施設（桑2694-0004）／非対面スマートロックで15時以降いつでも入室いただけます。',
      week:['日','月','火','水','木','金','土'],
      unavailable:'この日はご予約いただけません。空室日（緑色）をお選びください。',
      pickDate:'カレンダーから宿泊したい日をクリックしてください。',
      preselected:'いちばんお得な直近の空室日の料金を表示しています。別の日はカレンダーをタップしてください。',
      title:m=>m.slice(0,4)+'年 '+Number(m.slice(5,7))+'月',
      oneNight:(ci,co)=>'1泊（'+ci.slice(5).replace('-','/')+'〜'+co.slice(5).replace('-','/')+'）の料金を表示中。連泊の場合はチェックアウト日をクリックしてください。',
      perPerson:(pp,g,n)=>'1人あたり <strong>'+yen(pp)+'</strong>（税込・'+g+'名／'+n+'泊）'
    },
    en:{
      notice:'Tap any available date on the calendar to instantly check 1-night pricing (tap a later date for multi-night stays). No payment is taken on request.',
      foot:'Click an available date for a 1-night stay, or click a later date for check-out. Prices shown are per night for up to 5 guests (tax incl., +¥3,000 cleaning fee).',
      avail:'Available',booked:'Booked',closed:'Closed',notBookable:'Not bookable',out:'–',
      loading:'Loading availability…',
      checkIn:'Check-in',checkOut:'Check-out',adults:'Adults',children:'Children',
      maxHint:'Up to 11 guests total (base rate covers up to 5)',
      quoteBtn:'Check availability and price',checking:'Checking…',
      suggestTitle:'Nearby available dates (click to check price)',
      accom:'Accommodation',extra:'Additional guest fee',clean:'Cleaning fee',total:'Total (tax included)',
      best:'✓ Best rate on official site',
      guestTitle:'Guest details',name:'Guest name',kana:'Name in Katakana (optional)',email:'Email',phone:'Phone',
      addr:'Address',addrPh:'City / Prefecture / Country',
      arrival:'Estimated arrival (optional)',msg:'Message (optional)',
      agree:'I agree to the cancellation policy, house rules, and privacy policy.',
      submit:'Send reservation request',sending:'Sending…',
      hint1:'After checking availability (usually within 1 hour), we will email you a Stripe payment link if the request can be accepted. Your booking is confirmed once payment is complete.',
      hint2:'* Licensed Private Villa (Permit No. 桑2694-0004) / Contactless smart lock self check-in available anytime from 15:00.',
      week:['Sun','Mon','Tue','Wed','Thu','Fri','Sat'],
      unavailable:'This date is not available. Please pick a green available date.',
      pickDate:'Please select a check-in date on the calendar.',
      preselected:'Showing the best-value upcoming available date. Tap another date on the calendar to change it.',
      title:m=>new Date(Number(m.slice(0,4)),Number(m.slice(5,7))-1,1).toLocaleDateString('en-US',{year:'numeric',month:'long'}),
      oneNight:(ci,co)=>'Showing 1-night rate ('+ci+' to '+co+'). Click a later date for multi-night stays.',
      perPerson:(pp,g,n)=>'<strong>'+yen(pp)+'</strong> / person ('+g+' guests, '+n+' night'+(n>1?'s':'')+')'
    }
  };

  const getLang=()=>document.documentElement.lang==='ja'?'ja':'en';

  async function apiGet(params){
    const qs=new URLSearchParams(Object.assign({page:'api'},params)).toString();
    const res=await fetch(EXEC_URL+'?'+qs,{method:'GET',credentials:'omit',cache:'no-store'});
    const ct=(res.headers.get('content-type')||'').toLowerCase();
    if(!ct.includes('json'))throw new Error('NOT_JSON_API');
    return await res.json();
  }

  async function apiPost(bodyObj){
    const res=await fetch(EXEC_URL+'?page=api',{
      method:'POST',
      credentials:'omit',
      headers:{'Content-Type':'text/plain;charset=utf-8'},
      body:JSON.stringify(bodyObj)
    });
    return await res.json();
  }

  function mountNative(init,firstMonth){
    if(iframe)iframe.remove();
    if(fallbackNote)fallbackNote.remove();
    host.hidden=false;

    let lang=getLang(),initial=init,lastQuote=null,quoteSeq=0,startTracked=false;
    let calMonth=firstMonth.month,calMin=firstMonth.minMonth,calMax=firstMonth.maxMonth;
    let monthCache={[firstMonth.month]:firstMonth},dayMap={},selIn=null,selOut=null,isAutoOut=false,wasPreselected=false;
    firstMonth.days.forEach(d=>{dayMap[d.date]=d});

    host.innerHTML=`
      <div class="nv-book">
        <p class="nv-notice" id="nvb-notice"></p>
        <form id="nvb-form">
          <section class="nv-cal">
            <div class="nv-cal-head">
              <button type="button" class="nv-cal-nav" id="nvb-prev" aria-label="Previous month">&lsaquo;</button>
              <strong id="nvb-cal-title"></strong>
              <button type="button" class="nv-cal-nav" id="nvb-next" aria-label="Next month">&rsaquo;</button>
            </div>
            <div class="nv-cal-grid nv-cal-week" id="nvb-week"></div>
            <div id="nvb-cal-body"></div>
            <div class="nv-cal-foot">
              <p id="nvb-foot"></p>
              <div class="nv-cal-legend">
                <span><i style="background:#eaf1ea"></i><em id="nvb-leg-avail"></em></span>
                <span><i style="background:#f6e9e7"></i><em id="nvb-leg-booked"></em></span>
                <span><i style="background:#f1eee9"></i><em id="nvb-leg-out"></em></span>
              </div>
            </div>
          </section>
          <div class="nv-grid">
            <div class="nv-field"><label><span id="nvb-lbl-in"></span><b>*</b></label><input id="nvb-in" name="checkIn" type="date" min="${init.minDate}" max="${init.maxDate}" required></div>
            <div class="nv-field"><label><span id="nvb-lbl-out"></span><b>*</b></label><input id="nvb-out" name="checkOut" type="date" min="${init.minDate}" max="${init.maxDate}" required></div>
            <div class="nv-field"><label><span id="nvb-lbl-ad"></span><b>*</b></label><select id="nvb-adults" name="adults" required></select></div>
            <div class="nv-field"><label><span id="nvb-lbl-ch"></span><b>*</b></label><select id="nvb-children" name="children" required></select><small class="nv-hint" id="nvb-max-hint"></small></div>
          </div>
          <div class="nv-actions"><button class="nv-quote-btn" id="nvb-quote-btn" type="button"><span id="nvb-quote-lbl"></span></button></div>
          <p class="nv-msg" id="nvb-msg" role="alert"></p>
          <div class="nv-suggest" id="nvb-suggest" hidden>
            <p class="nv-suggest-title" id="nvb-suggest-title"></p>
            <div class="nv-suggest-list" id="nvb-suggest-list"></div>
          </div>
          <section class="nv-quote" id="nvb-quote" hidden>
            <div id="nvb-days" class="nv-days"></div>
            <div class="nv-qrow"><span id="nvb-q-accom"></span><strong id="nvb-v-accom"></strong></div>
            <div class="nv-qrow"><span id="nvb-q-extra"></span><strong id="nvb-v-extra"></strong></div>
            <div class="nv-qrow"><span id="nvb-q-clean"></span><strong id="nvb-v-clean"></strong></div>
            <div class="nv-qrow nv-qtotal"><span id="nvb-q-total"></span><strong id="nvb-v-total"></strong></div>
            <div class="nv-qsub"><span id="nvb-per-person"></span><span class="nv-qbest" id="nvb-best"></span></div>
          </section>
          <section id="nvb-guest" hidden>
            <h3 class="nv-gtitle" id="nvb-gtitle"></h3>
            <div class="nv-grid">
              <div class="nv-field"><label><span id="nvb-lbl-name"></span><b>*</b></label><input name="name" autocomplete="name" required></div>
              <div class="nv-field"><label id="nvb-lbl-kana"></label><input name="nameKana"></div>
              <div class="nv-field"><label><span id="nvb-lbl-email"></span><b>*</b></label><input name="email" type="email" autocomplete="email" required></div>
              <div class="nv-field"><label><span id="nvb-lbl-phone"></span><b>*</b></label><input name="phone" type="tel" autocomplete="tel" required></div>
              <div class="nv-field nv-wide"><label><span id="nvb-lbl-addr"></span><b>*</b></label><input id="nvb-addr" name="addressCountry" autocomplete="street-address" required></div>
              <div class="nv-field"><label id="nvb-lbl-arr"></label><input name="arrivalTime" type="time"></div>
              <div class="nv-field nv-wide"><label id="nvb-lbl-msg"></label><textarea name="message"></textarea></div>
            </div>
            <div class="nv-policy"><b>キャンセルポリシー / Cancellation policy</b><br>宿泊日の8日前まで：無料／7～4日前：宿泊料金の30％／3～2日前：50％／前日：80％／当日・無連絡：100％。返金時は決済手数料等を差し引く場合があります。台風、地震、交通機関の大幅な運休等は個別に対応します。<br><br>Up to 8 days before arrival: free; 7–4 days: 30%; 3–2 days: 50%; previous day: 80%; same day/no-show: 100%. Payment fees may be deducted from refunds. Force-majeure cases are reviewed individually.</div>
            <label class="nv-agree"><input name="agree" type="checkbox" required><span id="nvb-agree"></span></label>
            <button class="nv-pay-btn" id="nvb-pay-btn" type="submit"><span id="nvb-pay-lbl"></span></button>
            <p class="nv-hint" id="nvb-hint1"></p>
            <p class="nv-hint" id="nvb-hint2"></p>
          </section>
        </form>
        <section class="nv-success" id="nvb-success" hidden>
          <h2>予約リクエストを受け付けました</h2>
          <p>送信時点では予約はまだ確定しておらず、お支払いも発生していません。</p>
          <strong id="nvb-req-no"></strong>
          <p>空室を確認後、受付可能な場合はお支払いURLをメールでご案内します。お支払い完了をもって予約確定となります。</p>
          <div class="nv-en"><h3>Request received</h3><p>Your reservation is not yet confirmed and no payment has been taken. We will email you a payment link after confirming availability.</p></div>
        </section>
      </div>`;

    const $=s=>host.querySelector(s);
    const markStart=()=>{if(!startTracked){startTracked=true;track('direct_booking_start')}};
    host.addEventListener('click',markStart);
    host.addEventListener('change',markStart);

    for(let i=1;i<=initial.maxGuests;i++)$('#nvb-adults').add(new Option(i,i));
    $('#nvb-adults').value='4';

    function syncChildren(){
      const maxC=Math.max(0,Number(initial.maxGuests||11)-Number($('#nvb-adults').value||1));
      const cur=Math.min(Number($('#nvb-children').value||0),maxC);
      const sel=$('#nvb-children');sel.innerHTML='';
      for(let i=0;i<=maxC;i++)sel.add(new Option(i,i));
      sel.value=String(cur);
    }
    syncChildren();

    // Auto-preselected quotes use a separate event so direct_booking_quote keeps meaning "user-initiated quote"
    const trackQuote=(trigger,params)=>track(trigger==='preselect'?'direct_booking_autoquote':'direct_booking_quote',params);
    const setMsg=(txt,info)=>{const m=$('#nvb-msg');m.textContent=txt||'';m.classList.toggle('info',Boolean(info))};
    const nightsFree=(from,to)=>{for(let d=from;d<to;d=nextDay(d)){const info=dayMap[d];if(info&&info.status!=='available')return false}return true};

    function applyText(){
      lang=getLang();
      const t=TEXT[lang];
      $('#nvb-notice').textContent=t.notice;
      $('#nvb-foot').textContent=t.foot;
      $('#nvb-leg-avail').textContent=t.avail;
      $('#nvb-leg-booked').textContent=t.booked;
      $('#nvb-leg-out').textContent=t.notBookable;
      $('#nvb-lbl-in').textContent=t.checkIn;
      $('#nvb-lbl-out').textContent=t.checkOut;
      $('#nvb-lbl-ad').textContent=t.adults;
      $('#nvb-lbl-ch').textContent=t.children;
      $('#nvb-max-hint').textContent=t.maxHint;
      $('#nvb-quote-lbl').textContent=t.quoteBtn;
      $('#nvb-suggest-title').textContent=t.suggestTitle;
      $('#nvb-q-accom').textContent=t.accom;
      $('#nvb-q-extra').textContent=t.extra;
      $('#nvb-q-clean').textContent=t.clean;
      $('#nvb-q-total').textContent=t.total;
      $('#nvb-best').textContent=t.best;
      $('#nvb-gtitle').textContent=t.guestTitle;
      $('#nvb-lbl-name').textContent=t.name;
      $('#nvb-lbl-kana').textContent=t.kana;
      $('#nvb-lbl-email').textContent=t.email;
      $('#nvb-lbl-phone').textContent=t.phone;
      $('#nvb-lbl-addr').textContent=t.addr;
      $('#nvb-addr').placeholder=t.addrPh;
      $('#nvb-lbl-arr').textContent=t.arrival;
      $('#nvb-lbl-msg').textContent=t.msg;
      $('#nvb-agree').textContent=t.agree;
      $('#nvb-pay-lbl').textContent=t.submit;
      $('#nvb-hint1').textContent=t.hint1;
      $('#nvb-hint2').textContent=t.hint2;
      const w=$('#nvb-week');w.textContent='';
      t.week.forEach(n=>{const c=document.createElement('div');c.textContent=n;w.appendChild(c)});
      $('#nvb-cal-title').textContent=t.title(calMonth);
      renderMonth();
    }

    function renderMonth(){
      const data=monthCache[calMonth];if(!data)return;
      const t=TEXT[lang];
      $('#nvb-cal-title').textContent=t.title(calMonth);
      const grid=document.createElement('div');grid.className='nv-cal-grid';
      for(let i=0;i<toDate(data.days[0].date).getDay();i++){const b=document.createElement('div');b.className='nv-cal-day blank';grid.appendChild(b)}
      data.days.forEach(day=>{
        const cls=['nv-cal-day','is-'+day.status];
        if(selIn&&isAutoOut&&!wasPreselected&&day.date>selIn&&nightsFree(selIn,day.date))cls.push('can-checkout');
        if(day.date===selIn||day.date===selOut)cls.push('is-edge');
        else if(selIn&&selOut&&day.date>selIn&&day.date<selOut)cls.push('in-range');
        const cell=document.createElement('div');cell.className=cls.join(' ');cell.dataset.date=day.date;
        const num=document.createElement('span');num.className='nv-cal-num';num.textContent=Number(day.date.slice(8,10));
        const tag=document.createElement('span');tag.className='nv-cal-tag';
        tag.textContent=day.status==='available'?yen(day.price):day.status==='booked'?t.booked:day.status==='closed'?t.closed:t.out;
        cell.appendChild(num);cell.appendChild(tag);grid.appendChild(cell);
      });
      const body=$('#nvb-cal-body');body.textContent='';body.appendChild(grid);
      $('#nvb-prev').disabled=Boolean(calMin)&&calMonth<=calMin;
      $('#nvb-next').disabled=Boolean(calMax)&&calMonth>=calMax;
    }

    async function loadMonth(m){
      calMonth=m;$('#nvb-cal-title').textContent=TEXT[lang].title(m);
      if(monthCache[m]){renderMonth();return}
      $('#nvb-cal-body').innerHTML=`<p class="nv-cal-loading">${TEXT[lang].loading}</p>`;
      $('#nvb-prev').disabled=true;$('#nvb-next').disabled=true;
      try{
        const res=await apiGet({action:'month',month:m});
        if(!res.ok)throw new Error(res.error||'Error');
        monthCache[res.data.month]=res.data;
        res.data.days.forEach(d=>{dayMap[d.date]=d});
        calMin=res.data.minMonth;calMax=res.data.maxMonth;
        if(calMonth===res.data.month)renderMonth();
      }catch(e){
        $('#nvb-cal-body').innerHTML=`<p class="nv-cal-loading">${e.message||String(e)}</p>`;
      }
    }

    function applySelection(){
      $('#nvb-in').value=selIn||'';$('#nvb-out').value=selOut||'';
      lastQuote=null;$('#nvb-quote').hidden=true;$('#nvb-guest').hidden=true;$('#nvb-suggest').hidden=true;
    }

    function renderSuggestions(list){
      const box=$('#nvb-suggest'),wrap=$('#nvb-suggest-list');wrap.textContent='';
      if(!list||!list.length){box.hidden=true;return}
      list.forEach(item=>{
        const btn=document.createElement('button');btn.type='button';btn.className='nv-suggest-chip';
        btn.textContent=item.date.slice(5).replace('-','/')+'('+item.weekday+') '+yen(item.price);
        btn.addEventListener('click',()=>{
          track('direct_booking_date_select',{select_type:'suggest'});
          selIn=item.date;selOut=nextDay(item.date);isAutoOut=true;
          applySelection();
          if(item.date.slice(0,7)!==calMonth)loadMonth(item.date.slice(0,7));else renderMonth();
          runQuote(true);
        });
        wrap.appendChild(btn);
      });
      box.hidden=false;
    }

    async function runQuote(auto,trigger){
      const t=TEXT[lang];
      const ci=$('#nvb-in').value,co=$('#nvb-out').value;
      if(!ci){if(!auto)setMsg(t.pickDate,false);return}
      let finalOut=co;
      if(!finalOut||finalOut<=ci){finalOut=nextDay(ci);$('#nvb-out').value=finalOut;selOut=finalOut}
      const reqId=++quoteSeq;
      const btn=$('#nvb-quote-btn');btn.disabled=true;$('#nvb-quote-lbl').textContent=t.checking;
      $('#nvb-suggest').hidden=true;$('#nvb-quote').hidden=true;$('#nvb-guest').hidden=true;
      if(!auto)setMsg('',false);
      try{
        const res=await apiGet({action:'quote',checkIn:ci,checkOut:finalOut,adults:$('#nvb-adults').value,children:$('#nvb-children').value});
        if(reqId!==quoteSeq)return;
        btn.disabled=false;$('#nvb-quote-lbl').textContent=t.quoteBtn;
        if(!res.ok){trackQuote(trigger,{quote_result:'error'});setMsg(res.error||'Error',false);return}
        const q=res.quote;
        if(!q.available){
          trackQuote(trigger,{quote_result:'unavailable'});
          setMsg(q.message,false);
          renderSuggestions(q.suggestedDates||[]);
          return;
        }
        lastQuote=q;
        trackQuote(trigger,{quote_result:'available',nights:q.nights,guests:q.guests});
        $('#nvb-v-accom').textContent=yen(q.accommodation);
        $('#nvb-v-extra').textContent=yen(q.extraGuestFee);
        $('#nvb-v-clean').textContent=yen(q.cleaningFee);
        $('#nvb-v-total').textContent=yen(q.total);
        const pp=Math.round(q.total/Math.max(1,q.guests));
        $('#nvb-per-person').innerHTML=t.perPerson(pp,q.guests,q.nights);
        $('#nvb-days').textContent=q.breakdown.map(d=>d.date+'  '+yen(d.price)+'  '+d.label).join(' ／ ');
        $('#nvb-quote').hidden=false;$('#nvb-guest').hidden=false;
        setMsg(trigger==='preselect'?t.preselected:(isAutoOut?t.oneNight(ci,finalOut):''),trigger==='preselect'||isAutoOut);
      }catch(e){
        if(reqId!==quoteSeq)return;
        btn.disabled=false;$('#nvb-quote-lbl').textContent=t.quoteBtn;
        trackQuote(trigger,{quote_result:'error'});
        setMsg(e.message||String(e),false);
      }
    }

    $('#nvb-cal-body').addEventListener('click',ev=>{
      const cell=ev.target.closest('.nv-cal-day[data-date]');if(!cell)return;
      const date=cell.dataset.date,day=dayMap[date];
      // After an automatic preselect, the visitor's first tap picks a new check-in date (not a check-out)
      const firstTapAfterPreselect=wasPreselected;wasPreselected=false;
      if(!firstTapAfterPreselect&&selIn&&isAutoOut&&date>selIn&&nightsFree(selIn,date)){
        track('direct_booking_date_select',{select_type:'checkout'});
        selOut=date;isAutoOut=false;applySelection();renderMonth();runQuote(true);return;
      }
      if(!day||day.status!=='available'){track('direct_booking_date_select',{select_type:'unavailable'});setMsg(TEXT[lang].unavailable,false);return}
      track('direct_booking_date_select',{select_type:'checkin'});
      selIn=date;selOut=nextDay(date);isAutoOut=true;applySelection();renderMonth();runQuote(true);
    });

    $('#nvb-prev').addEventListener('click',()=>loadMonth(shiftMonth(calMonth,-1)));
    $('#nvb-next').addEventListener('click',()=>loadMonth(shiftMonth(calMonth,1)));
    $('#nvb-quote-btn').addEventListener('click',()=>runQuote(false));
    $('#nvb-adults').addEventListener('change',()=>{syncChildren();lastQuote=null;if($('#nvb-in').value)runQuote(true)});
    $('#nvb-children').addEventListener('change',()=>{lastQuote=null;if($('#nvb-in').value)runQuote(true)});
    ['#nvb-in','#nvb-out'].forEach(sel=>$(sel).addEventListener('change',()=>{
      selIn=$('#nvb-in').value||null;selOut=$('#nvb-out').value||null;isAutoOut=false;
      if(selIn&&(!selOut||selOut<=selIn)){selOut=nextDay(selIn);$('#nvb-out').value=selOut;isAutoOut=true}
      lastQuote=null;if(monthCache[calMonth])renderMonth();if(selIn&&selOut)runQuote(true);
    }));

    $('#nvb-form').addEventListener('submit',async ev=>{
      ev.preventDefault();if(!lastQuote)return;
      const t=TEXT[lang];
      const btn=$('#nvb-pay-btn');btn.disabled=true;$('#nvb-pay-lbl').textContent=t.sending;setMsg('',false);
      const data=Object.fromEntries(new FormData($('#nvb-form')).entries());
      data.agree=host.querySelector('[name=agree]').checked;
      try{
        const res=await apiPost({action:'request',payload:data});
        btn.disabled=false;$('#nvb-pay-lbl').textContent=t.submit;
        if(res&&res.ok&&res.reservationId){
          track('direct_booking_request',{nights:lastQuote.nights,guests:lastQuote.guests,value:lastQuote.total,currency:'JPY'});
          $('#nvb-form').hidden=true;
          $('#nvb-req-no').textContent=(lang==='ja'?'リクエスト番号：':'Request number: ')+res.reservationId;
          $('#nvb-success').hidden=false;
          host.scrollIntoView({behavior:'smooth',block:'start'});
          return;
        }
        setMsg((res&&res.error)||(lang==='ja'?'リクエストを送信できませんでした。':'Unable to send your request.'),false);
      }catch(e){
        btn.disabled=false;$('#nvb-pay-lbl').textContent=t.submit;
        setMsg(e.message||String(e),false);
      }
    });

    window.addEventListener('nv11-language-change',applyText);
    applyText();

    // When the form first comes into view, preselect the cheapest upcoming available night and show its quote,
    // so visitors see a concrete price without having to pick a date first.
    function preselect(){
      if(selIn)return;
      const days=((monthCache[calMonth]||firstMonth).days||[]).filter(d=>d.status==='available'&&Number(d.price)>0);
      if(!days.length)return;
      const min=Math.min(...days.map(d=>Number(d.price)));
      const pick=days.find(d=>Number(d.price)===min)||days[0];
      selIn=pick.date;selOut=nextDay(pick.date);isAutoOut=true;wasPreselected=true;
      applySelection();renderMonth();runQuote(true,'preselect');
    }
    if('IntersectionObserver' in window){
      const io=new IntersectionObserver(entries=>{
        if(entries.some(e=>e.isIntersecting)){io.disconnect();preselect()}
      },{threshold:0.25});
      io.observe(host);
    }
  }

  apiGet({action:'init'}).then(res=>{
    if(res&&res.ok&&res.init&&res.firstMonth)mountNative(res.init,res.firstMonth);
  }).catch(()=>{
    // Keep existing iframe active until GAS Version 25 (?page=api) is deployed
  });
})();
