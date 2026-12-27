'use strict';
const WHATSAPP_NUMBER = '8801325996717';
const products = [
  {id:'sapphire',category:'perfume',image:'sapphire',en:{name:'Sapphire Blue',format:'Perfume spray'},bn:{name:'নীল স্যাফায়ার',format:'পারফিউম স্প্রে'}},
  {id:'duo',category:'gift',image:'duo',en:{name:'Gold & Emerald Duo',format:'Travel spray & attar'},bn:{name:'সোনালি ও সবুজ জুটি',format:'ট্রাভেল স্প্রে ও আতর'}},
  {id:'golden',category:'perfume',image:'golden',en:{name:'Golden Classic',format:'Perfume spray'},bn:{name:'গোল্ডেন ক্লাসিক',format:'পারফিউম স্প্রে'}},
  {id:'filigree',category:'perfume',image:'filigree',en:{name:'Filigree',format:'Perfume spray'},bn:{name:'ফিলিগ্রি',format:'পারফিউম স্প্রে'}},
  {id:'attar',category:'attar',image:'attar',en:{name:'Crown Attar',format:'Attar'},bn:{name:'ক্রাউন আতর',format:'আতর'}},
  {id:'frosted',category:'gift',image:'frosted',en:{name:'Frosted & Amber',format:'Perfume pair'},bn:{name:'ফ্রস্টেড ও অ্যাম্বার',format:'পারফিউম জুটি'}}
];
const strings = {
 en:{skip:'Skip to content',homeLabel:'AZRA Perfume — home',logoAlt:'AZRA Perfume emblem',menu:'Menu',menuClose:'Close menu',navLabel:'Main navigation',languageLabel:'Language selection',navCollection:'Collection',navFinder:'Find your scent',navStory:'Our story',navOrder:'How to order',navFaq:'FAQ',heroKicker:'The AZRA fragrance house',heroTitle:'A little mystery.<br>A lasting impression.',heroText:'Discover perfume and attar in a collection made to be found in your own way.',heroCta:'Explore the collection',heroCaption:'A considered collection of fragrance',heroAlt:'AZRA perfume and attar collection arranged in an emerald setting',scrollHint:'Scroll to discover',stageKicker:'A closer look',stageTitle:'Meet the collection.',stageText:'Six names to explore. Choose one to see its format and ask AZRA for more.',conceptShort:'Concept image',stageCurrent:'THE SIGNATURE LINEUP',stageDetail:'Ask AZRA for fragrance notes, product details and price.',quickView:'View details',whatsappAsk:'Ask on WhatsApp',previous:'Previous fragrance',next:'Next fragrance',collectionKicker:'The AZRA selection',collectionTitle:'Find your own signature.',collectionText:'Perfume, attar and gift pairings. Every choice begins with a conversation.',filterLabel:'Filter products',filterAll:'All fragrances',filterPerfume:'Perfume',filterAttar:'Attar',filterGift:'Gift sets',conceptNote:'Images are concepts and real products may differ.',cardQuickView:'Quick view',orderOnWhatsApp:'Ask on WhatsApp',giftKicker:'A thoughtful pairing',giftTitle:'Two ways to wear a scent.',giftText:'Discover a travel spray and attar together in the Gold & Emerald Duo. Ask AZRA about the set, availability and price.',giftCta:'Ask about this set',giftAlt:'AZRA travel spray and attar gift pairing concept',finderKicker:'Follow your curiosity',finderTitle:'Where does your scent story begin?',finderText:'Choose a format, then explore the names in that part of the collection.',finderPerfume:'Perfume',finderPerfumeDetail:'Explore the perfume collection',finderAttar:'Attar',finderAttarDetail:'Discover the attar option',finderGift:'Gift pairings',finderGiftDetail:'See fragrance pairings',finderHint:'Select a point in the constellation.',finderResult:'Explore these fragrances:',seeAll:'See the full collection',storyKicker:'The AZRA feeling',storyTitle:'A fragrance is a feeling, remembered.',storyText:'AZRA brings perfume and attar together in a collection to explore, wear and share. Tell us what you are looking for; we can help you discover the right option.',storyCta:'Get to know AZRA',storyAlt:'AZRA fragrance bottles displayed in a quiet, light-filled setting',orderKicker:'A personal conversation',orderTitle:'Your fragrance, just a message away.',orderText:'Ask about a product and confirm the details with AZRA directly.',stepOneTitle:'Choose a fragrance',stepOneText:'Explore the collection and pick a product to ask about.',stepTwoTitle:'Message AZRA',stepTwoText:'The WhatsApp message includes your selected product.',stepThreeTitle:'Confirm the details',stepThreeText:'Ask about price, availability and delivery before confirming.',deliveryLabel:'Delivery information',deliveryText:'Message AZRA to confirm delivery areas, timing and charges.',faqKicker:'Good to know',faqTitle:'Questions, answered.',faqPriceQ:'How do I find the price?',faqPriceA:'Message AZRA for the price of the product you are interested in.',faqNotesQ:'Can I ask about fragrance notes?',faqNotesA:'Yes. Message AZRA for scent details about a specific product.',faqDeliveryQ:'Where do you deliver?',faqDeliveryA:'Please ask AZRA to confirm delivery areas, timing and charges.',faqImagesQ:'Will the product look exactly like the image?',faqImagesA:'Images are concepts and real products may differ. Message AZRA about the product you will receive.',faqOrderQ:'How can I order?',faqOrderA:'Choose a product and use its WhatsApp button to send AZRA a product-specific enquiry.',contactKicker:'Your next signature scent',contactTitle:'Let’s find it together.',contactText:'Ask AZRA about a fragrance, gift option or delivery detail.',contactCta:'Chat with AZRA on WhatsApp',whatsappLabel:'Chat with AZRA on WhatsApp',whatsappFloat:'WhatsApp',footerText:'Perfume and attar, chosen with care.',backTop:'Back to top ↑',close:'Close product details',dialogKicker:'A closer look',dialogDetail:'Message AZRA for fragrance notes and product details.',priceMessage:'Message AZRA for the price.',availabilityMessage:'Ask about current availability.',dialogCta:'Ask about this product on WhatsApp',messageLead:'Hello AZRA, I’m interested in',productLabel:'Product',formatLabel:'Format',messageAsk:'Please share the price and current availability.',generalMessage:'Hello AZRA, please share information about your perfume and attar collection, including prices and availability.',productAlt:'concept image'},
 bn:{skip:'মূল কনটেন্টে যান',homeLabel:'AZRA পারফিউম — মূল পাতা',logoAlt:'AZRA পারফিউমের প্রতীক',menu:'মেনু',menuClose:'মেনু বন্ধ করুন',navLabel:'প্রধান নেভিগেশন',languageLabel:'ভাষা নির্বাচন',navCollection:'সংগ্রহ',navFinder:'সুবাস খুঁজুন',navStory:'আমাদের কথা',navOrder:'অর্ডার করার নিয়ম',navFaq:'সাধারণ প্রশ্ন',heroKicker:'AZRA সুগন্ধির দুনিয়া',heroTitle:'একটু রহস্য।<br>মনে থাকার মতো ছাপ।',heroText:'নিজের মতো করে খুঁজে নিন পারফিউম ও আতরের সংগ্রহ।',heroCta:'সংগ্রহ দেখুন',heroCaption:'যত্নে বাছাই করা সুবাসের সংগ্রহ',heroAlt:'পান্না সবুজ সাজে AZRA পারফিউম ও আতরের সংগ্রহ',scrollHint:'আরও দেখতে স্ক্রল করুন',stageKicker:'আরও কাছ থেকে',stageTitle:'চিনে নিন সংগ্রহকে।',stageText:'দেখার জন্য ছয়টি নাম। ধরন জানতে এবং আরও তথ্য চাইতে একটি বেছে নিন।',conceptShort:'ধারণামূলক ছবি',stageCurrent:'নির্বাচিত সুবাস',stageDetail:'সুবাসের নোট, পণ্যের বিবরণ ও দাম জানতে AZRA-কে মেসেজ করুন।',quickView:'বিস্তারিত দেখুন',whatsappAsk:'WhatsApp-এ জানতে চান',previous:'আগের সুবাস',next:'পরের সুবাস',collectionKicker:'AZRA-র নির্বাচন',collectionTitle:'খুঁজে নিন আপনার স্বাক্ষর।',collectionText:'পারফিউম, আতর ও উপহারের জুটি। প্রতিটি পছন্দের শুরু একটি কথোপকথনে।',filterLabel:'পণ্য বাছাই',filterAll:'সব সুবাস',filterPerfume:'পারফিউম',filterAttar:'আতর',filterGift:'গিফট সেট',conceptNote:'ছবিগুলো ধারণামূলক; আসল পণ্য ভিন্ন হতে পারে।',cardQuickView:'বিস্তারিত',orderOnWhatsApp:'WhatsApp-এ জানুন',giftKicker:'ভাবনাপূর্ণ জুটি',giftTitle:'সুবাস ব্যবহারের দুই ধরন।',giftText:'গোল্ড অ্যান্ড এমেরাল্ড জুটিতে একসঙ্গে আছে ট্রাভেল স্প্রে ও আতর। সেট, প্রাপ্যতা ও দাম জানতে AZRA-কে মেসেজ করুন।',giftCta:'এই সেট সম্পর্কে জানুন',giftAlt:'AZRA ট্রাভেল স্প্রে ও আতরের উপহারের জুটির ধারণামূলক ছবি',finderKicker:'কৌতূহল অনুসরণ করুন',finderTitle:'সুবাসের গল্প শুরু কোথায়?',finderText:'একটি ধরন বেছে নিন, তারপর সংগ্রহের সেই অংশের নামগুলো দেখুন।',finderPerfume:'পারফিউম',finderPerfumeDetail:'পারফিউমের সংগ্রহ দেখুন',finderAttar:'আতর',finderAttarDetail:'আতরের বিকল্পটি দেখুন',finderGift:'উপহারের জুটি',finderGiftDetail:'সুবাসের জুটি দেখুন',finderHint:'সুবাস দেখতে একটি বিন্দু বেছে নিন।',finderResult:'এই সুবাসগুলো দেখতে পারেন:',seeAll:'সম্পূর্ণ সংগ্রহ দেখুন',storyKicker:'AZRA-র অনুভব',storyTitle:'সুবাস এক অনুভূতি, যা মনে থাকে।',storyText:'AZRA-র সংগ্রহে পারফিউম ও আতর—দেখুন, ব্যবহার করুন, উপহার দিন। কী খুঁজছেন জানান; সঠিক বিকল্পটি খুঁজে নিতে আমরা সাহায্য করব।',storyCta:'AZRA-কে চিনুন',storyAlt:'আলো-ভরা শান্ত পরিবেশে AZRA সুগন্ধির বোতল',orderKicker:'সরাসরি কথা বলুন',orderTitle:'আপনার সুবাস, একটি মেসেজ দূরে।',orderText:'পণ্য সম্পর্কে জানতে সরাসরি AZRA-র সঙ্গে বিস্তারিত নিশ্চিত করুন।',stepOneTitle:'সুবাস বেছে নিন',stepOneText:'সংগ্রহ দেখুন এবং যে পণ্যটি জানতে চান সেটি বেছে নিন।',stepTwoTitle:'AZRA-কে মেসেজ করুন',stepTwoText:'WhatsApp মেসেজে আপনার বেছে নেওয়া পণ্যের নাম থাকবে।',stepThreeTitle:'বিস্তারিত নিশ্চিত করুন',stepThreeText:'অর্ডার নিশ্চিত করার আগে দাম, প্রাপ্যতা ও ডেলিভারি সম্পর্কে জেনে নিন।',deliveryLabel:'ডেলিভারি তথ্য',deliveryText:'ডেলিভারি এলাকা, সময় ও চার্জ নিশ্চিত করতে AZRA-কে মেসেজ করুন।',faqKicker:'জেনে নিন',faqTitle:'আপনার প্রশ্নের উত্তর।',faqPriceQ:'দাম কীভাবে জানব?',faqPriceA:'আপনার পছন্দের পণ্যের দাম জানতে AZRA-কে মেসেজ করুন।',faqNotesQ:'সুবাসের নোট সম্পর্কে জানতে পারি?',faqNotesA:'হ্যাঁ। নির্দিষ্ট পণ্যের সুবাসের বিবরণ জানতে AZRA-কে মেসেজ করুন।',faqDeliveryQ:'কোথায় ডেলিভারি হয়?',faqDeliveryA:'ডেলিভারি এলাকা, সময় ও চার্জ নিশ্চিত করতে AZRA-কে জিজ্ঞেস করুন।',faqImagesQ:'পণ্য কি ছবির মতোই দেখতে হবে?',faqImagesA:'ছবিগুলো ধারণামূলক; আসল পণ্য ভিন্ন হতে পারে। আপনি যে পণ্যটি পাবেন, তা জানতে AZRA-কে মেসেজ করুন।',faqOrderQ:'কীভাবে অর্ডার করব?',faqOrderA:'পণ্য বেছে নিয়ে তার WhatsApp বাটন ব্যবহার করে AZRA-কে সেই পণ্য সম্পর্কে মেসেজ পাঠান।',contactKicker:'আপনার পরের পছন্দের সুবাস',contactTitle:'চলুন, একসঙ্গে খুঁজে নিই।',contactText:'সুবাস, উপহার বা ডেলিভারি সম্পর্কে AZRA-কে জিজ্ঞেস করুন।',contactCta:'AZRA-র সঙ্গে WhatsApp-এ কথা বলুন',whatsappLabel:'AZRA-র সঙ্গে WhatsApp-এ কথা বলুন',whatsappFloat:'WhatsApp',footerText:'যত্ন নিয়ে বেছে নেওয়া পারফিউম ও আতর।',backTop:'উপরে ফিরুন ↑',close:'পণ্যের বিবরণ বন্ধ করুন',dialogKicker:'আরও কাছ থেকে',dialogDetail:'সুবাসের নোট ও পণ্যের বিবরণ জানতে AZRA-কে মেসেজ করুন।',priceMessage:'দাম জানতে AZRA-কে মেসেজ করুন।',availabilityMessage:'বর্তমানে পাওয়া যাচ্ছে কি না জিজ্ঞেস করুন।',dialogCta:'এই পণ্য সম্পর্কে WhatsApp-এ জানুন',messageLead:'হ্যালো AZRA, আমি জানতে আগ্রহী',productLabel:'পণ্য',formatLabel:'ধরন',messageAsk:'দয়া করে দাম ও বর্তমান প্রাপ্যতা জানাবেন।',generalMessage:'হ্যালো AZRA, পারফিউম ও আতরের সংগ্রহ, দাম এবং প্রাপ্যতা সম্পর্কে তথ্য জানাবেন।',productAlt:'ধারণামূলক ছবি'}
};
let language='en';
let activeProduct=products[0];
let currentStage=0;
let activeFilter='all';
const grid=document.querySelector('#product-grid');
const dialog=document.querySelector('#product-dialog');
const dialogImage=document.querySelector('#dialog-image');
const dialogTitle=document.querySelector('#dialog-title');
const dialogFormat=document.querySelector('#dialog-format');
const dialogOrder=document.querySelector('#dialog-order');
const stageImage=document.querySelector('#stage-image');
const stageName=document.querySelector('#stage-name');
const stageFormat=document.querySelector('#stage-format');
const stageCount=document.querySelector('#stage-count');
const copy=key=>strings[language][key];
function waUrl(product){
 const p=product[language];
 const message=`${copy('messageLead')} ${p.name}.\n${copy('productLabel')}: ${p.name}\n${copy('formatLabel')}: ${p.format}\n${copy('messageAsk')}`;
 return `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(message)}`;
}
function generalWaUrl(){return `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(copy('generalMessage'))}`;}
function responsiveSrc(image){return `assets/${image}-640.webp`;}
function responsiveSet(image){return `assets/${image}-420.webp 420w, assets/${image}-640.webp 640w, assets/${image}-860.webp 860w`;}
function getProduct(id){return products.find(item=>item.id===id)||products[0];}
function renderProducts(){
 const visible=activeFilter==='all'?products:products.filter(p=>p.category===activeFilter);
 grid.innerHTML=visible.map((product,index)=>{
  const text=product[language];
  return `<article class="product-item product-${product.id}" data-category="${product.category}">
   <div class="product-image-wrap"><img src="${responsiveSrc(product.image)}" srcset="${responsiveSet(product.image)}" sizes="(max-width: 700px) 48vw, (max-width: 1050px) 45vw, 30vw" width="640" height="853" alt="${text.name} ${copy('productAlt')}" loading="lazy" decoding="async"><span class="product-number">${String(products.indexOf(product)+1).padStart(2,'0')}</span></div>
   <div class="product-info"><p class="product-format">${text.format}</p><h3>${text.name}</h3><div class="product-actions"><a class="product-order" href="${waUrl(product)}" data-product-order="${product.id}" target="_blank" rel="noopener noreferrer"><span>${copy('orderOnWhatsApp')}</span><span aria-hidden="true">↗</span></a><button class="quick-view" type="button" data-quick-view="${product.id}">${copy('cardQuickView')} <span aria-hidden="true">↗</span></button></div></div>
  </article>`;
 }).join('');
}
function renderStage(){
 const product=products[currentStage],text=product[language];
 stageImage.src=responsiveSrc(product.image);
 stageImage.srcset=responsiveSet(product.image);
 stageImage.alt=`${text.name} ${copy('productAlt')}`;stageImage.classList.toggle('is-attar-crop',product.image==='attar');
 stageImage.dataset.i18nAltProduct=product.id;
 stageName.textContent=text.name;
 stageFormat.textContent=text.format;
 stageCount.textContent=`${String(currentStage+1).padStart(2,'0')} / ${String(products.length).padStart(2,'0')}`;
 document.querySelector('#stage-order').href=waUrl(product);
 document.querySelector('#stage-quick-view').dataset.quickView=product.id;
}
function openProduct(id){
 activeProduct=getProduct(id);const text=activeProduct[language];
 dialogImage.src=responsiveSrc(activeProduct.image);dialogImage.srcset=responsiveSet(activeProduct.image);dialogImage.alt=`${text.name} ${copy('productAlt')}`;dialogImage.classList.toggle('is-attar-crop',activeProduct.image==='attar');
 dialogTitle.textContent=text.name;dialogFormat.textContent=text.format;dialogOrder.href=waUrl(activeProduct);
 if(!dialog.open) dialog.showModal();
}
function setFilter(filter){
 activeFilter=filter;document.querySelectorAll('.constellation-node').forEach(node=>node.setAttribute('aria-pressed','false'));

 document.querySelectorAll('.filter-button').forEach(button=>{const active=button.dataset.filter===filter;button.classList.toggle('is-active',active);button.setAttribute('aria-pressed',String(active));});
 renderProducts();
}
function setLanguage(next){
 language=next;document.documentElement.lang=next;
 document.querySelectorAll('[data-i18n]').forEach(node=>{const value=copy(node.dataset.i18n);if(value!==undefined){if(node.dataset.i18n==='heroTitle')node.innerHTML=value;else node.textContent=value;}});
 document.querySelectorAll('[data-i18n-aria]').forEach(node=>{const value=copy(node.dataset.i18nAria);if(value!==undefined)node.setAttribute('aria-label',value);});
 document.querySelectorAll('[data-i18n-alt]').forEach(node=>{const value=copy(node.dataset.i18nAlt);if(value!==undefined)node.alt=value;});
 document.querySelectorAll('[data-lang]').forEach(button=>button.setAttribute('aria-pressed',String(button.dataset.lang===next)));
 document.querySelectorAll('[data-whatsapp-general]').forEach(link=>link.href=generalWaUrl());
 document.querySelectorAll('[data-whatsapp-product]').forEach(link=>link.href=waUrl(getProduct(link.dataset.whatsappProduct)));
 if(menuButton.getAttribute('aria-expanded')==='true')menuButton.textContent=copy('menuClose');
 renderProducts();renderStage();
 if(dialog.open)openProduct(activeProduct.id);
}

document.querySelectorAll('[data-lang]').forEach(button=>button.addEventListener('click',()=>setLanguage(button.dataset.lang)));
document.querySelectorAll('.filter-button').forEach(button=>button.addEventListener('click',()=>setFilter(button.dataset.filter)));
grid.addEventListener('click',event=>{const control=event.target.closest('[data-quick-view]');if(control)openProduct(control.dataset.quickView);});
document.querySelector('#stage-quick-view').addEventListener('click',event=>openProduct(event.currentTarget.dataset.quickView));
document.querySelector('#stage-prev').addEventListener('click',()=>{currentStage=(currentStage+products.length-1)%products.length;renderStage();});
document.querySelector('#stage-next').addEventListener('click',()=>{currentStage=(currentStage+1)%products.length;renderStage();});
document.querySelectorAll('.constellation-node').forEach(button=>button.addEventListener('click',()=>{
 const category=button.dataset.format;setFilter(category);
 const matching=products.filter(product=>product.category===category);
 document.querySelector('#finder-result').textContent=`${copy('finderResult')} ${matching.map(product=>product[language].name).join(' · ')}`;
 document.querySelectorAll('.constellation-node').forEach(node=>node.setAttribute('aria-pressed',String(node===button)));
 document.querySelectorAll('.filter-button').forEach(node=>node.setAttribute('aria-pressed',String(node.dataset.filter===category)));document.querySelectorAll('.filter-button').forEach(node=>node.classList.toggle('is-active',node.dataset.filter===category));
 document.querySelector('#collection').scrollIntoView({behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'auto':'smooth',block:'start'});
}));
document.querySelector('.finder-link').addEventListener('click',()=>{setFilter('all');document.querySelector('#finder-result').textContent=copy('finderHint');document.querySelectorAll('.constellation-node').forEach(node=>node.setAttribute('aria-pressed','false'));});
document.querySelector('.dialog-close').addEventListener('click',()=>dialog.close());
dialog.addEventListener('click',event=>{if(event.target===dialog)dialog.close();});
const menuButton=document.querySelector('.menu-toggle');const nav=document.querySelector('#main-nav');
function closeMenu(){menuButton.setAttribute('aria-expanded','false');menuButton.textContent=copy('menu');nav.classList.remove('is-open');}
menuButton.addEventListener('click',()=>{const opening=menuButton.getAttribute('aria-expanded')!=='true';menuButton.setAttribute('aria-expanded',String(opening));menuButton.textContent=opening?copy('menuClose'):copy('menu');nav.classList.toggle('is-open',opening);if(opening)nav.querySelector('a').focus();});
nav.querySelectorAll('a').forEach(link=>link.addEventListener('click',closeMenu));
document.addEventListener('keydown',event=>{if(event.key==='Escape'&&menuButton.getAttribute('aria-expanded')==='true'){closeMenu();menuButton.focus();}});
document.addEventListener('click',event=>{if(menuButton.getAttribute('aria-expanded')==='true'&&!nav.contains(event.target)&&!menuButton.contains(event.target))closeMenu();});
window.addEventListener('resize',()=>{if(window.innerWidth>800&&menuButton.getAttribute('aria-expanded')==='true')closeMenu();},{passive:true});
let scrollFrame=false;window.addEventListener('scroll',()=>{if(!scrollFrame){scrollFrame=true;requestAnimationFrame(()=>{document.querySelector('#site-header').classList.toggle('is-scrolled',window.scrollY>24);scrollFrame=false;});}},{passive:true});
if('IntersectionObserver'in window&&!matchMedia('(prefers-reduced-motion: reduce)').matches){document.body.classList.add('motion-ready');const observer=new IntersectionObserver(entries=>entries.forEach(entry=>{if(entry.isIntersecting){entry.target.classList.add('is-visible');observer.unobserve(entry.target);}}),{threshold:.12,rootMargin:'0px 0px -35px'});document.querySelectorAll('.reveal').forEach(item=>observer.observe(item));}else document.querySelectorAll('.reveal').forEach(item=>item.classList.add('is-visible'));
document.querySelector('#year').textContent=new Date().getFullYear();
renderProducts();renderStage();document.querySelectorAll('[data-whatsapp-general]').forEach(link=>link.href=generalWaUrl());document.querySelectorAll('[data-whatsapp-product]').forEach(link=>link.href=waUrl(getProduct(link.dataset.whatsappProduct)));
