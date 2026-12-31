const tag=document.currentScript||document.querySelector('script[data-id]')
const id=tag&&tag.dataset?tag.dataset.id:''
if(id){
  window.dataLayer=window.dataLayer||[]
  function gtag(){window.dataLayer.push(arguments)}
  window.gtag=gtag
  const cleanLocation=location.origin+location.pathname
  gtag('js',new Date())
  gtag('config',id,{
    send_page_view:false,
    allow_google_signals:false,
    allow_ad_personalization_signals:false,
    page_location:cleanLocation,
    page_path:location.pathname,
    page_referrer:''
  })
  gtag('event','page_view',{
    page_location:cleanLocation,
    page_path:location.pathname,
    page_referrer:'',
    page_title:document.title
  })
  const isLocal=location.hostname==='localhost'||location.hostname==='127.0.0.1'
  if(!isLocal){
    const loadGtag=()=>{
      const el=document.createElement('script')
      el.async=true
      el.src='https://www.googletagmanager.com/gtag/js?id='+encodeURIComponent(id)
      document.head.appendChild(el)
    }
    if(document.readyState==='complete')setTimeout(loadGtag,1200)
    else window.addEventListener('load',()=>setTimeout(loadGtag,1200),{once:true})
  }
}
