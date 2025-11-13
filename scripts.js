/* Paste this into scripts.js */

// Simple navigation enhancements + mobile menu + basic form handling
document.addEventListener('DOMContentLoaded',()=>{
  const menuBtn = document.getElementById('btn-menu')
  const nav = document.getElementById('main-nav')

  if(menuBtn && nav){
    menuBtn.addEventListener('click',()=>{
      nav.style.display = nav.style.display === 'flex' || nav.style.display === 'block' ? 'none' : 'flex'
    })
  }

  // Turn links with [data-link] into SPA-like navigation when possible
  document.querySelectorAll('a[data-link]').forEach(a=>{
    a.addEventListener('click',async (e)=>{
      const href = a.getAttribute('href')
      // if href references a local html page, try to fetch and inject its <main> content
      if(href && href.endsWith('.html') && href !== window.location.pathname.split('/').pop()){
        e.preventDefault()
        try{
          const res = await fetch(href)
          if(res.ok){
            const text = await res.text()
            // extract content between <main ...>...</main>
            const mainMatch = text.match(/<main[\s\S]*?>[\s\S]*?<\/main>/i)
            if(mainMatch){
              document.getElementById('app').innerHTML = mainMatch[0]
              history.pushState({page:href},'',href)
              // re-run scripts for dynamic elements (forms etc)
              runAfterPageLoad()
            } else {
              window.location.href = href // fallback
            }
          } else window.location.href = href
        } catch(err){
          console.error('Erro ao carregar a página:',err);
          window.location.href = href
        }
      }
    })
  })

  // handle back/forward
  window.addEventListener('popstate', (e)=>{
    const p = location.pathname.split('/').pop() || 'index.html'
    if(p !== (document.location +'') ){
      // try to fetch
      fetch(p).then(r=>r.ok? r.text(): null).then(t=>{
        if(t){
          const mainMatch = t.match(/<main[\s\S]*?>[\s\S]*?<\/main>/i)
          if(mainMatch) document.getElementById('app').innerHTML = mainMatch[0]
        }
      })
    }
  })

  runAfterPageLoad()
})

function runAfterPageLoad(){
  // mark active nav link
  const path = location.pathname.split('/').pop() || 'index.html'
  document.querySelectorAll('.main-nav a').forEach(a=>{
    a.classList.toggle('active', a.getAttribute('href')===path)
  })

  // contact form
  const contactForm = document.getElementById('contactForm')
  if(contactForm){
    contactForm.addEventListener('submit',(e)=>{
      e.preventDefault()
      const fd = new FormData(contactForm)
      const data = Object.fromEntries(fd.entries())
      // basic validation
      if(!data.name || !data.email || !data.message){
        alert('Por favor, preencha todos os campos.')
        return
      }
      // save to localStorage as "messages"
      const messages = JSON.parse(localStorage.getItem('bookoffee_messages')||'[]')
      messages.push({...data, date:new Date().toISOString()})
      localStorage.setItem('bookoffee_messages', JSON.stringify(messages))
      contactForm.reset()
      alert('Mensagem enviada — obrigado!')
    })
  }

  // reservation button (example)
  document.querySelectorAll('[data-reserve]').forEach(btn=>{
    btn.addEventListener('click',()=>{
      const name = prompt('Nome para reserva:')
      if(name){
        const res = JSON.parse(localStorage.getItem('bookoffee_reservations')||'[]')
        res.push({name, date:new Date().toISOString()})
        localStorage.setItem('bookoffee_reservations', JSON.stringify(res))
        alert('Reserva criada para ' + name)
      }
    })
  })
}

/* End of scripts.js */