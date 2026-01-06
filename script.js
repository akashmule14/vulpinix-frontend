// script.js - Updated for backend integration, bounding boxes, and publish gating

// Smooth scroll for anchor links
document.querySelectorAll('a[href^="#"]').forEach(a=>{
  a.addEventListener("click",e=>{
    e.preventDefault();
    const t=document.querySelector(a.getAttribute("href"));
    if(t) t.scrollIntoView({behavior:"smooth"});
  });
});

// CTA/demo placeholders
document.querySelectorAll(".cta,.demo").forEach(b=>b.addEventListener("click",()=>{}));

// Rail icons keyboard access
document.querySelectorAll(".rail-icon").forEach(icon=>{
  icon.setAttribute("tabindex","0");
  icon.addEventListener("keypress",e=>{ if(e.key==="Enter") icon.click(); });
});

// Elements
const uploadBtn=document.getElementById("uploadBtn"),
      fileInput=document.getElementById("fileInput"),
      uploadBox=document.getElementById("uploadBox"),
      nextStep=document.getElementById("nextStep"),
      uploadFilePreview=document.getElementById("uploadFilePreview"),
      summaryPreview=document.getElementById("summaryPreview"),
      changeFileBtn=document.getElementById("changeFileBtn"),
      aiCaptionEl=document.getElementById("aiCaption"),
      aiHashtagsEl=document.getElementById("aiHashtags"),
      aiPlatformsEl=document.getElementById("aiPlatforms"),
      platformBlocks=document.getElementById("platformBlocks"),
      applyPlatformsBtn=document.getElementById("applyPlatforms"),
      selectedPlatformsEl=document.getElementById("selectedPlatforms"),
      estimatedReachEl=document.getElementById("estimatedReach"),
      aiScoreEl=document.getElementById("aiScore"),
      costEstEl=document.getElementById("costEst"),
      publishBtn=document.getElementById("publishBtn"),
      analysisStatus=document.getElementById("analysisStatus"),
      progressFill=document.getElementById("progressFill"),
      analysisErrorEl=document.getElementById("analysisError");

// Platform metadata + render
const PLATFORM_META=[
  {id:"instagram",label:"Instagram",best:"Best: 11 AM - 1 PM",svg:`<svg width="28" height="28" viewBox="0 0 24 24" aria-hidden="true"><defs><linearGradient id="igGrad" x1="0" x2="1"><stop offset="0" stop-color="#f58529"/><stop offset="0.5" stop-color="#dd2a7b"/><stop offset="1" stop-color="#515bd4"/></linearGradient></defs><rect x="2" y="2" width="20" height="20" rx="5" fill="url(#igGrad)"/><circle cx="12" cy="12" r="3.2" fill="#fff"/><circle cx="17.5" cy="6.5" r="1.1" fill="#fff"/></svg>`},
  {id:"facebook",label:"Facebook",best:"Best: 1 PM - 3 PM",svg:`<svg width="28" height="28" viewBox="0 0 24 24" aria-hidden="true"><rect x="2" y="2" width="20" height="20" rx="4" fill="#1877F2"/><path d="M14 8.5h1.8V6.2H14c-1.1 0-1.8.7-1.8 1.8V9H10v2.2h2.2v5.6H14v-5.6h1.6L17 9H14V8.5z" fill="#fff"/></svg>`},
  {id:"youtube",label:"YouTube",best:"Best: 2 PM - 4 PM",svg:`<svg width="28" height="28" viewBox="0 0 24 24" aria-hidden="true"><rect x="2" y="5" width="20" height="14" rx="4" fill="#FF0000"/><path d="M10 9.5l6 3.5-6 3.5V9.5z" fill="#fff"/></svg>`},
  {id:"linkedin",label:"LinkedIn",best:"Best: 9 AM - 11 AM",svg:`<svg width="28" height="28" viewBox="0 0 24 24" aria-hidden="true"><rect x="2" y="2" width="20" height="20" rx="4" fill="#0A66C2"/><path d="M7.5 10.5h2.2v7H7.5v-7zM8.6 8.6a1.1 1.1 0 1 0 0-2.2 1.1 1.1 0 0 0 0 2.2zM12.2 10.5h2.1v1h.03c.29-.55 1-1.13 2.07-1.13 2.22 0 2.63 1.46 2.63 3.36v3.77h-2.2v-3.34c0-.8-.02-1.83-1.12-1.83-1.12 0-1.29.87-1.29 1.77v3.4h-2.2v-7z" fill="#fff"/></svg>`},
  {id:"twitter",label:"Twitter",best:"Best: 12 PM - 3 PM",svg:`<svg width="28" height="28" viewBox="0 0 24 24" aria-hidden="true"><rect x="2" y="2" width="20" height="20" rx="4" fill="#1DA1F2"/><path d="M7.8 17.2c6.1 0 9.4-5 9.4-9.4v-.4c.6-.4 1.1-.9 1.5-1.5-.6.3-1.2.5-1.9.6.7-.4 1.2-1 1.4-1.7-.7.4-1.5.7-2.3.9C14.6 4.2 13.4 4 12.2 4c-1.9 0-3.4 1.5-3.4 3.4 0 .3 0 .6.1.9C6.9 8.1 4.6 6.7 3.1 4.6c-.3.6-.5 1.3-.5 2 0 1.2.6 2.3 1.6 2.9-.6 0-1.2-.2-1.7-.5v.1c0 1.9 1.4 3.5 3.2 3.9-.3.1-.6.1-.9.1-.2 0-.4 0-.6-.1.4 1.3 1.6 2.2 3 2.2-1.1.9-2.5 1.4-4 1.4-.3 0-.6 0-.9-.1 1.4.9 3 1.4 4.7 1.4" fill="#fff"/></svg>`},
  {id:"pinterest",label:"Pinterest",best:"Best: 8 PM - 11 PM",svg:`<svg width="28" height="28" viewBox="0 0 24 24" aria-hidden="true"><rect x="2" y="2" width="20" height="20" rx="4" fill="#E60023"/><path d="M12.2 7.2c-1.6 0-2.6 1-2.6 2.3 0 .9.4 1.5 1.1 1.8.1.1.2 0 .2-.1.1-.2.3-.8.4-1 .0-.1 0-.2-.1-.3-.2-.2-.4-.6-.4-1 0-.9.7-1.6 1.6-1.6.9 0 1.6.7 1.6 1.6 0 .9-.6 1.6-1.4 1.6-.5 0-.9-.3-1-.7-.1-.2-.3-.5-.3-.8 0-.3.1-.6.3-.8.2-.2.5-.3.8-.3.6 0 1.1.5 1.1 1.1 0 .6-.4 1.1-1 1.1-.2 0-.4 0-.6-.1-.1 0-.2 0-.2.1-.1.3-.2.6-.2.9 0 .9.7 1.6 1.6 1.6 1.6 0 2.6-1 2.6-2.6 0-1.6-1-2.6-2.6-2.6z" fill="#fff"/></svg>`}
];

function seedPlatformBlocks(){
  if(!platformBlocks) return;
  platformBlocks.innerHTML="";
  PLATFORM_META.forEach(p=>{
    const block=document.createElement("div");
    block.className="platform-card-block";
    block.dataset.platform=p.id;
    block.innerHTML=`
      <div class="platform-card-left">
        <div class="platform-icon" aria-hidden="true">${p.svg}</div>
        <div style="min-width:0">
          <div class="platform-label">${p.label}</div>
          <div class="platform-best">${p.best}</div>
        </div>
      </div>
      <div class="platform-card-right">
        <label class="switch" aria-label="Toggle ${p.label}">
          <input type="checkbox" name="platform-toggle" value="${p.id}" />
          <span class="track"><span class="thumb"></span></span>
        </label>
      </div>`;
    platformBlocks.appendChild(block);
  });
}
seedPlatformBlocks();

// Upload interactions
if(uploadBtn && fileInput && uploadBox){
  uploadBtn.addEventListener("click",()=>fileInput.click());
  fileInput.addEventListener("change",()=>{ if(fileInput.files.length) handleUpload(fileInput.files[0]); });
  uploadBox.addEventListener("dragover",e=>{ e.preventDefault(); uploadBox.style.borderColor="#00ffff"; });
  uploadBox.addEventListener("dragleave",()=>{ uploadBox.style.borderColor="rgba(0,255,255,.3)"; });
  uploadBox.addEventListener("drop",e=>{ e.preventDefault(); const f=e.dataTransfer.files[0]; if(f) handleUpload(f); });
}

// animate progress to 100% over given duration (ms)
function animateProgress(duration){
  return new Promise(resolve=>{
    if(!progressFill){ setTimeout(resolve,duration); return; }
    const start=Date.now();
    progressFill.style.width="2%";
    const id=setInterval(()=>{
      const elapsed=Date.now()-start;
      const pct=Math.min(98, Math.round((elapsed/duration)*98)+2);
      progressFill.style.width = pct + "%";
      if(elapsed>=duration){
        clearInterval(id);
        progressFill.style.width="100%";
        // small delay to let 100% render
        setTimeout(resolve, 120);
      }
    },16);
  });
}

// read file as dataURL (returns Promise)
function readFileAsDataURL(file){
  return new Promise(resolve=>{
    const r=new FileReader();
    r.onload=e=>resolve(e.target.result);
    r.onerror=()=>resolve(null);
    r.readAsDataURL(file);
  });
}

// draw bounding boxes on preview (expects bboxes array of [x,y,w,h] normalized 0..1 or pixels)
function drawBoxesOnPreview(bboxes){
  const container = uploadFilePreview;
  if(!container) return;
  const img = container.querySelector("img");
  // remove old overlay
  const old = container.querySelector("canvas.overlay");
  if(old) old.remove();
  if(!img || !bboxes || bboxes.length===0) return;
  const canvas = document.createElement("canvas");
  canvas.className = "overlay";
  canvas.style.position = "absolute";
  canvas.style.left = 0;
  canvas.style.top = 0;
  canvas.style.pointerEvents = "none";
  container.style.position = "relative";
  container.appendChild(canvas);
  const setSize = ()=>{
    canvas.width = img.clientWidth;
    canvas.height = img.clientHeight;
    canvas.style.width = img.clientWidth + "px";
    canvas.style.height = img.clientHeight + "px";
    const ctx = canvas.getContext("2d");
    ctx.clearRect(0,0,canvas.width,canvas.height);
    ctx.lineWidth = Math.max(2, Math.round(canvas.width * 0.006));
    ctx.strokeStyle = "rgba(255,80,80,0.95)";
    ctx.fillStyle = "rgba(255,80,80,0.12)";
    bboxes.forEach(b=>{
      let x=b[0], y=b[1], w=b[2], h=b[3];
      if(x<=1 && y<=1 && w<=1 && h<=1){
        x = x * canvas.width;
        y = y * canvas.height;
        w = w * canvas.width;
        h = h * canvas.height;
      }
      ctx.fillRect(x,y,w,h);
      ctx.strokeRect(x,y,w,h);
    });
  };
  setSize();
  window.addEventListener("resize", setSize);
}

// call backend analyze endpoint and return parsed JSON or error object
async function callAnalyzeBackend(file){
  const fd = new FormData();
  fd.append("file", file);
  try{
    const resp = await fetch("http://localhost:8000/analyze", { method: "POST", body: fd });
    if(!resp.ok){
      const text = await resp.text().catch(()=>null);
      throw new Error(`Server returned ${resp.status}${text?": "+text:""}`);
    }
    const data = await resp.json();
    return data;
  }catch(err){
    console.error("Analyze error:", err);
    return { error: true, message: err.message || "Analysis error" };
  }
}

// main upload handler: show indeterminate strip, call backend, render results
async function handleUpload(file){
  // reset error
  if(analysisErrorEl) { analysisErrorEl.classList.add("hidden"); analysisErrorEl.textContent = ""; }

  // show next-step area and analysis strip
  uploadBox.classList.add("hidden");
  nextStep.classList.remove("hidden");
  if(analysisStatus) analysisStatus.classList.remove("hidden");
  if(progressFill) progressFill.style.width="2%";

  // start reading file in background (if image)
  let dataURL = null;
  if(file && file.type && file.type.startsWith("image/")){
    const readPromise = readFileAsDataURL(file);
    // animate progress while we call backend (minimum 1s)
    const backendPromise = callAnalyzeBackend(file);
    // run both in parallel but ensure at least 1s progress
    await animateProgress(1000);
    dataURL = await readPromise;
    // set previews
    const imgHtml = dataURL ? `<img src="${dataURL}" alt="Uploaded preview" />` : (file.name || "");
    if(uploadFilePreview) uploadFilePreview.innerHTML = dataURL ? imgHtml : (file.name || "");
    if(summaryPreview) summaryPreview.innerHTML = dataURL ? imgHtml : (file.name || "");
    // wait for backend result (it may already be done)
    const result = await backendPromise;
    // hide analysis strip after a short moment
    if(analysisStatus) setTimeout(()=>analysisStatus.classList.add("hidden"), 120);
    if(result && result.error){
      // show friendly error in UI
      if(aiCaptionEl) aiCaptionEl.textContent = "Analysis failed. Please try again.";
      if(aiHashtagsEl) aiHashtagsEl.textContent = result.message || "Server error";
      if(analysisErrorEl){ analysisErrorEl.textContent = result.message || "Analysis failed"; analysisErrorEl.classList.remove("hidden"); }
      console.error("Analysis failed:", result.message);
      return;
    }
    // render results
    renderAnalysisResult(result);
  } else {
    // non-image: simulate 1s analysis then show filename
    await animateProgress(1000);
    if(uploadFilePreview) uploadFilePreview.textContent = file.name || "";
    if(summaryPreview) summaryPreview.textContent = file.name || "";
    if(analysisStatus) setTimeout(()=>analysisStatus.classList.add("hidden"), 120);
  }
}

// render analysis JSON into the UI and enforce gating
function renderAnalysisResult(result){
  if(!result) return;
  // Nudity
  const nudity = result.nudity || {label:"unknown", score:0};
  const nudityBadge = `${nudity.label} (${Math.round((nudity.score||0)*100)}%)`;
  if(aiCaptionEl) aiCaptionEl.textContent = result.notes || "Policy scan complete.";
  if(aiHashtagsEl) aiHashtagsEl.textContent = `Nudity: ${nudityBadge}`;

  // Trademarks list
  if(aiPlatformsEl){
    aiPlatformsEl.innerHTML = "";
    (result.trademarks || []).forEach(t=>{
      const li = document.createElement("li");
      li.textContent = `${t.brand} — ${Math.round((t.score||0)*100)}%`;
      aiPlatformsEl.appendChild(li);
    });
  }

  // Text density
  if(estimatedReachEl) estimatedReachEl.textContent = (result.text_density?.percent_area ?? 0) + "% area";
  if(aiScoreEl) aiScoreEl.textContent = Math.round((result.aiScore||0)*100) + "%";

  // draw bounding boxes if provided
  const boxes = (result.trademarks || []).map(t => t.bbox).filter(Boolean);
  if(boxes.length) drawBoxesOnPreview(boxes);

  // publish gating: block if explicit nudity or trademark score >= 0.8 or too much text
  const trademarkBlocked = (result.trademarks || []).some(t => (t.score||0) >= 0.8);
  const nudityBlocked = (nudity.label === "explicit");
  const textBlocked = !!(result.text_density && result.text_density.too_much_text);
  const blocked = trademarkBlocked || nudityBlocked || textBlocked;
  if(publishBtn) publishBtn.disabled = blocked;

  // show short summary
  if(aiHashtagsEl){
    const msgs = [];
    if(nudityBlocked) msgs.push("Explicit nudity detected");
    if(trademarkBlocked) msgs.push("Trademark match above threshold");
    if(textBlocked) msgs.push("Too much text in image");
    if(msgs.length===0) msgs.push("Policy check passed");
    aiHashtagsEl.textContent = msgs.join(" • ");
  }
}

// Change file
if(changeFileBtn) changeFileBtn.addEventListener("click",()=>{
  nextStep.classList.add("hidden");
  uploadBox.classList.remove("hidden");
  if(uploadFilePreview) uploadFilePreview.innerHTML="";
  if(summaryPreview) summaryPreview.innerHTML="";
  if(fileInput) fileInput.value="";
  if(analysisErrorEl){ analysisErrorEl.classList.add("hidden"); analysisErrorEl.textContent = ""; }
});

// Apply platform selection
if(applyPlatformsBtn && platformBlocks && selectedPlatformsEl){
  applyPlatformsBtn.addEventListener("click",()=>{
    const chosen=Array.from(platformBlocks.querySelectorAll('input[name="platform-toggle"]:checked'))
      .map(cb=>PLATFORM_META.find(p=>p.id===cb.value)?.label).filter(Boolean);
    selectedPlatformsEl.textContent=chosen.length?chosen.join(", "):"";
  });
}

// Publish placeholder
if(publishBtn) publishBtn.addEventListener("click",()=>{
  // final publish gating check
  if(publishBtn.disabled){
    alert("Publishing is blocked due to policy flags. Please review the analysis.");
    return;
  }
  alert("Publish flow not implemented in demo. Proceed to scheduling/publish in production.");
});
