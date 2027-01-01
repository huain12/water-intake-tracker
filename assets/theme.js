(function(){try{if(localStorage.getItem('sipsheet_theme')==='dark')document.body.classList.add('dark');}catch(e){}
document.addEventListener('DOMContentLoaded',function(){var b=document.getElementById('themeBtn');if(!b)return;
b.addEventListener('click',function(){document.body.classList.toggle('dark');
try{localStorage.setItem('sipsheet_theme',document.body.classList.contains('dark')?'dark':'light');}catch(e){}});});})();
