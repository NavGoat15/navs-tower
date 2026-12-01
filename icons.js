/* Keep Defender icon set: two-tone filled SVGs with a dark outline, replacing emoji so every screen shares one look.
   Loaded first; app.js and game.js call ic(name) to get the markup. */
(()=>{
const O='stroke="#1b1408" stroke-width="1.6" stroke-linejoin="round" stroke-linecap="round"';
const P={
  meteor:`<path d="M3 21l7-7M5 15l4-4M9 19l4-4" stroke="#ffb347" stroke-width="2.4" stroke-linecap="round" fill="none"/><circle cx="15.5" cy="8.5" r="6" fill="#ff7a2a" ${O}/><circle cx="14" cy="7" r="2.2" fill="#ffd27a"/>`,
  frost:`<g stroke="#1b1408" stroke-width="4.2" stroke-linecap="round"><path d="M12 2.5v19M3.8 7.2l16.4 9.6M3.8 16.8l16.4-9.6"/></g><g stroke="#bfeaff" stroke-width="2.2" stroke-linecap="round"><path d="M12 2.5v19M3.8 7.2l16.4 9.6M3.8 16.8l16.4-9.6"/></g><circle cx="12" cy="12" r="2.6" fill="#ffffff" ${O}/>`,
  repair:`<path d="M14.5 3.5a5 5 0 0 0-4.6 6.8L3.5 16.7a2 2 0 0 0 2.8 2.8l6.4-6.4a5 5 0 0 0 6.8-4.6l-3 3-2.8-.6-.6-2.8z" fill="#c8d2dc" ${O}/><circle cx="5.2" cy="18" r="1" fill="#1b1408"/>`,
  shop:`<path d="M3 4h2.6l2.2 11h10.4l2-8H6.4" fill="none" stroke="#1b1408" stroke-width="3.4" stroke-linejoin="round" stroke-linecap="round"/><path d="M3 4h2.6l2.2 11h10.4l2-8H6.4" fill="#ffd54a" stroke="#ffd54a" stroke-width="1.6" stroke-linejoin="round"/><circle cx="9" cy="19.5" r="1.9" fill="#ffd54a" ${O}/><circle cx="17" cy="19.5" r="1.9" fill="#ffd54a" ${O}/>`,
  sword:`<path d="M19.5 3l1.5 1.5-10 10-1.5-1.5z" fill="#e8eef5" ${O}/><path d="M6.5 13.5l4 4M4 20l3.5-3.5" fill="none" stroke="#1b1408" stroke-width="3.6" stroke-linecap="round"/><path d="M6.5 13.5l4 4" stroke="#ffc83c" stroke-width="2" stroke-linecap="round"/><path d="M4 20l3.5-3.5" stroke="#8a5a2c" stroke-width="2" stroke-linecap="round"/>`,
  castle:`<path d="M3 21V8h3v2h2V8h3v2h2V8h3v2h2V8h3v13z" fill="#c4c8d0" ${O}/><path d="M10 21v-5a2 2 0 0 1 4 0v5z" fill="#6a4424" ${O}/><path d="M12 3v5M12 3l4 1.5-4 1.5" fill="#e2514b" ${O}/>`,
  wall:`<path d="M2.5 6h19v13h-19z" fill="#b9bcc2" ${O}/><path d="M2.5 10.3h19M2.5 14.7h19M8 6v4.3M16 6v4.3M12 10.3v4.4M5 14.7V19M19 14.7V19M12 14.7V19" stroke="#5d6066" stroke-width="1.3"/>`,
  hammer:`<path d="M13.5 9.5l-9 9 2 2 9-9" fill="#8a5a2c" ${O}/><path d="M11 5.5l3-2.5 6.5 6.5-2.5 3z" fill="#c8d2dc" ${O}/>`,
  tower:`<path d="M6 21l1.5-12h9L18 21z" fill="#c4c8d0" ${O}/><path d="M5 9V4h2.5v2H10V4h4v2h2.5V4H19v5z" fill="#a9adb6" ${O}/><path d="M10.5 21v-4a1.5 1.5 0 0 1 3 0v4z" fill="#6a4424" ${O}/>`,
  heart:`<path d="M12 20.5S3 15 3 9a4.5 4.5 0 0 1 9-1 4.5 4.5 0 0 1 9 1c0 6-9 11.5-9 11.5z" fill="#ff5a5a" ${O}/><path d="M7 7.5a2 2 0 0 0-1.8 2" stroke="#ffd0d0" stroke-width="1.6" stroke-linecap="round" fill="none"/>`,
  bow:`<path d="M8 2.5C17 6 17 18 8 21.5" fill="none" stroke="#1b1408" stroke-width="4.4" stroke-linecap="round"/><path d="M8 2.5C17 6 17 18 8 21.5" fill="none" stroke="#c07a3a" stroke-width="2.4" stroke-linecap="round"/><path d="M8 2.5v19" stroke="#efe6d2" stroke-width="1.2"/><path d="M2.5 12h16" stroke="#1b1408" stroke-width="3.2" stroke-linecap="round"/><path d="M2.5 12h16" stroke="#e8dcc0" stroke-width="1.4" stroke-linecap="round"/><path d="M22 12l-4.5-3v6z" fill="#c8d2dc" ${O}/><path d="M2 9.5l2.5 2.5L2 14.5" fill="none" stroke="#e2514b" stroke-width="1.8" stroke-linecap="round"/>`,
  bomb:`<circle cx="10.5" cy="13.5" r="7" fill="#3a3a44" ${O}/><circle cx="8" cy="11" r="2" fill="#7a7a88"/><path d="M15 8.5l2.5-2.5" stroke="#1b1408" stroke-width="3"/><path d="M17.5 6c1-1.5 2.5-1.5 3.5-.5" stroke="#c8a46a" stroke-width="1.6" fill="none"/><circle cx="21" cy="5" r="1.8" fill="#ffb347"/>`,
  bolt:`<path d="M13.5 2L5 13.5h6L9.5 22 19 9.5h-6.5z" fill="#ffd54a" ${O}/>`,
  target:`<circle cx="12" cy="12" r="9" fill="#ff5a5a" ${O}/><circle cx="12" cy="12" r="6" fill="#fff"/><circle cx="12" cy="12" r="3" fill="#ff5a5a"/>`,
  plus:`<path d="M12 4v16M4 12h16" stroke="#1b1408" stroke-width="6" stroke-linecap="round"/><path d="M12 4v16M4 12h16" stroke="#7dff8a" stroke-width="3.4" stroke-linecap="round"/>`,
  lock:`<path d="M7.5 10V7.5a4.5 4.5 0 0 1 9 0V10" fill="none" stroke="#1b1408" stroke-width="4"/><path d="M7.5 10V7.5a4.5 4.5 0 0 1 9 0V10" fill="none" stroke="#c8d2dc" stroke-width="2"/><rect x="4.5" y="10" width="15" height="11" rx="2.5" fill="#ffc83c" ${O}/><circle cx="12" cy="15.5" r="1.6" fill="#1b1408"/>`,
  burst:`<path d="M12 1.8l2.4 6 6.3-1.8-3.8 5.3 4.7 4.3-6.4.4L14 22l-2-6-2 6-1.2-6-6.4-.4 4.7-4.3L3.3 6l6.3 1.8z" fill="#ff8a3c" ${O}/><circle cx="12" cy="12" r="3.2" fill="#ffe27a"/>`,
  crit:`<path d="M12 2l2.6 7.4L22 12l-7.4 2.6L12 22l-2.6-7.4L2 12l7.4-2.6z" fill="#b07cff" ${O}/><path d="M12 7l1.2 3.8L17 12l-3.8 1.2L12 17" fill="#e8d4ff"/>`,
  gift:`<rect x="3" y="9" width="18" height="12" rx="2" fill="#e2514b" ${O}/><rect x="2" y="7" width="20" height="4" rx="1.5" fill="#ff7a6e" ${O}/><path d="M12 7v14" stroke="#ffd54a" stroke-width="3"/><path d="M12 7c-2-4-6-4-6-1.5S10 7 12 7c2 0 6 1 6-1.5S14 3 12 7z" fill="#ffd54a" ${O}/>`,
  wheel:`<circle cx="12" cy="12" r="9.5" fill="#ffd54a" ${O}/><path d="M12 12V2.5A9.5 9.5 0 0 1 20.2 7.2z" fill="#e2514b"/><path d="M12 12l8.2 4.8A9.5 9.5 0 0 1 12 21.5z" fill="#35c6ff"/><path d="M12 12H3.8A9.5 9.5 0 0 1 7.3 3.7z" fill="#7dff8a"/><circle cx="12" cy="12" r="9.5" fill="none" ${O}/><circle cx="12" cy="12" r="2.4" fill="#fff" ${O}/>`,
  chest:`<path d="M3 10a5 5 0 0 1 5-5h8a5 5 0 0 1 5 5v1H3z" fill="#c07a3a" ${O}/><rect x="3" y="11" width="18" height="9" rx="1.5" fill="#a0602a" ${O}/><path d="M3 11h18" stroke="#e6c35a" stroke-width="2"/><rect x="10" y="9.5" width="4" height="5" rx="1" fill="#ffd54a" ${O}/>`,
  pause:`<rect x="6" y="4.5" width="4" height="15" rx="1.2" fill="#fff" ${O}/><rect x="14" y="4.5" width="4" height="15" rx="1.2" fill="#fff" ${O}/>`,
  play:`<path d="M7 4.5v15l12-7.5z" fill="#fff" ${O}/>`,
  sound:`<path d="M3.5 9h4l5-4.5v15l-5-4.5h-4z" fill="#fff" ${O}/><path d="M16 8.5a5 5 0 0 1 0 7M18.5 6a8.5 8.5 0 0 1 0 12" stroke="#fff" stroke-width="2" stroke-linecap="round" fill="none"/>`,
  mute:`<path d="M3.5 9h4l5-4.5v15l-5-4.5h-4z" fill="#fff" ${O}/><path d="M16 9l5 6M21 9l-5 6" stroke="#ff5a5a" stroke-width="2.4" stroke-linecap="round"/>`,
  close:`<path d="M6 6l12 12M18 6L6 18" stroke="#fff" stroke-width="3.2" stroke-linecap="round"/>`,
  check:`<path d="M4.5 12.5l5 5 10-11" stroke="#1b1408" stroke-width="5" stroke-linecap="round" stroke-linejoin="round" fill="none"/><path d="M4.5 12.5l5 5 10-11" stroke="#7dff8a" stroke-width="2.8" stroke-linecap="round" stroke-linejoin="round" fill="none"/>`,
  star:`<path d="M12 2.5l2.9 6 6.6.8-4.9 4.5 1.3 6.6L12 17.2l-5.9 3.2 1.3-6.6-4.9-4.5 6.6-.8z" fill="#ffc83c" ${O}/>`,
  flag:`<path d="M5 21V3" stroke="#1b1408" stroke-width="3" stroke-linecap="round"/><path d="M5 21V3" stroke="#c8d2dc" stroke-width="1.4"/><path d="M6 4h12l-3 4 3 4H6z" fill="#ffc83c" ${O}/>`,
  shield:`<path d="M12 2.5l8 3v6c0 5-3.5 8.5-8 10-4.5-1.5-8-5-8-10v-6z" fill="#4a98ff" ${O}/><path d="M12 5v14c3-1.4 5.4-4 5.4-7.5V7z" fill="#8fc4ff"/>`,
  warning:`<path d="M12 3l10 18H2z" fill="#ffc83c" ${O}/><path d="M12 10v5" stroke="#1b1408" stroke-width="2.4" stroke-linecap="round"/><circle cx="12" cy="18" r="1.3" fill="#1b1408"/>`,
  up:`<path d="M12 3l8 9h-5v9H9v-9H4z" fill="#7dff8a" ${O}/>`,
  speed:`<path d="M3 5.5v13l8-6.5zM12 5.5v13l8-6.5z" fill="#fff" ${O}/>`,
  auto:`<path d="M19 12a7 7 0 1 1-2.1-5" fill="none" stroke="#1b1408" stroke-width="4.2" stroke-linecap="round"/><path d="M19 12a7 7 0 1 1-2.1-5" fill="none" stroke="#fff" stroke-width="2.2" stroke-linecap="round"/><path d="M14.5 3.5l4 3.2-4.6 1.8z" fill="#fff" ${O}/>`
};
window.IC=P;
window.ic=(n,cls)=>'<svg class="ic'+(cls?' '+cls:'')+'" viewBox="0 0 24 24" aria-hidden="true">'+(P[n]||'')+'</svg>';
})();
