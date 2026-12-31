
(function(){
  "use strict";

  /* 工具：Toast */
  var toastEl = document.getElementById('toast');
  var toastTimer = null;
  function toast(msg){
    if(!toastEl) return;
    toastEl.textContent = msg;
    toastEl.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function(){
      toastEl.classList.remove('show');
    }, 2400);
  }

  /* 1. 移动端导航折叠 */
  var navToggle = document.getElementById('navToggle');
  var mainNav = document.getElementById('mainNav');
  function setNav(open){
    if(!navToggle || !mainNav) return;
    navToggle.setAttribute('aria-expanded', open ? 'true' : 'false');
    mainNav.classList.toggle('open', !!open);
  }
  if(navToggle){
    navToggle.addEventListener('click', function(){
      var isOpen = navToggle.getAttribute('aria-expanded') === 'true';
      setNav(!isOpen);
    });
  }
  if(mainNav){
    mainNav.addEventListener('click', function(e){
      if(e.target && e.target.tagName === 'A'){
        if(window.innerWidth < 860){
          setNav(false);
        }
      }
    });
    document.addEventListener('keydown', function(e){
      if(e.key === 'Escape'){
        setNav(false);
      }
    });
  }
  window.addEventListener('resize', function(){
    if(window.innerWidth >= 860){
      setNav(true);
    }else{
      setNav(false);
    }
  });
  /* 初始化桌面端展开 */
  if(window.innerWidth >= 860){ setNav(true); }

  /* 2. 视频筛选 + 搜索 */
  var filterButtons = Array.prototype.slice.call(document.querySelectorAll('.chipbtn'));
  var searchInput = document.getElementById('videoSearch');
  var cards = Array.prototype.slice.call(document.querySelectorAll('#videoCards .card'));
  var noResult = document.getElementById('noResult');
  var filterNotice = document.getElementById('filterNotice');
  var currentFilter = 'all';

  function applyFilters(){
    var query = (searchInput && searchInput.value || '').trim().toLowerCase();
    var visible = 0;
    cards.forEach(function(card){
      var catOk = (currentFilter === 'all') || (card.getAttribute('data-cat') === currentFilter);
      var text = (card.textContent + ' ' + (card.getAttribute('data-keywords') || '') + ' ' + (card.querySelector('img') ? card.querySelector('img').alt : '')).toLowerCase();
      var queryOk = !query || text.indexOf(query) !== -1;
      var show = catOk && queryOk;
      card.style.display = show ? '' : 'none';
      if(show) visible++;
    });
    if(noResult) noResult.style.display = visible === 0 ? 'block' : 'none';
    if(filterNotice){
      if(visible === 0){
        filterNotice.textContent = '当前条件下没有匹配内容，可尝试更换关键词或点击“全部”。';
        filterNotice.classList.add('show');
      }else if(currentFilter !== 'all' || query){
        filterNotice.textContent = '已筛选出 ' + visible + ' 段陪练内容，点击“全部”可恢复完整清单。';
        filterNotice.classList.add('show');
      }else{
        filterNotice.classList.remove('show');
      }
    }
  }

  filterButtons.forEach(function(btn){
    btn.addEventListener('click', function(){
      filterButtons.forEach(function(b){
        b.classList.remove('active');
        b.setAttribute('aria-pressed','false');
      });
      btn.classList.add('active');
      btn.setAttribute('aria-pressed','true');
      currentFilter = btn.getAttribute('data-filter') || 'all';
      applyFilters();
    });
  });

  if(searchInput){
    searchInput.addEventListener('input', applyFilters);
    searchInput.addEventListener('keydown', function(e){
      if(e.key === 'Escape'){
        searchInput.value = '';
        applyFilters();
      }
    });
  }

  /* 3. 点赞 */
  var likeBtn = document.getElementById('likeBtn');
  var likeCount = document.getElementById('likeCount');
  if(likeBtn && likeCount){
    likeBtn.addEventListener('click', function(){
      var liked = likeBtn.classList.toggle('liked');
      likeBtn.setAttribute('aria-pressed', liked ? 'true' : 'false');
      var n = parseInt(likeCount.textContent, 10) || 0;
      likeCount.textContent = String(liked ? n + 1 : Math.max(0, n - 1));
      toast(liked ? '已记录你的喜欢' : '已取消喜欢');
    });
  }

  /* 4. 收藏 */
  var saveBtn = document.getElementById('saveBtn');
  if(saveBtn){
    saveBtn.addEventListener('click', function(){
      var saved = saveBtn.classList.toggle('saved');
      saveBtn.setAttribute('aria-pressed', saved ? 'true' : 'false');
      saveBtn.querySelector('span:last-of-type').textContent = saved ? '已收藏到清单' : '收藏到我的清单';
      toast(saved ? '已加入你的陪练清单' : '已从清单移除');
    });
  }

  /* 5. 复制链接 */
  var copyBtn = document.getElementById('copyBtn');
  if(copyBtn){
    copyBtn.addEventListener('click', function(){
      var url = window.location.href;
      function done(ok){
        toast(ok ? '页面链接已复制' : '复制失败，请手动复制地址栏链接');
      }
      if(navigator.clipboard && navigator.clipboard.writeText){
        navigator.clipboard.writeText(url).then(function(){ done(true); }, function(){ done(false); });
      }else{
        try{
          var ta = document.createElement('textarea');
          ta.value = url;
          ta.style.position = 'fixed';
          ta.style.opacity = '0';
          document.body.appendChild(ta);
          ta.select();
          var ok = document.execCommand('copy');
          document.body.removeChild(ta);
          done(ok);
        }catch(err){
          done(false);
        }
      }
    });
  }

  /* 6. 分享提示 */
  var shareBtn = document.getElementById('shareBtn');
  if(shareBtn){
    shareBtn.addEventListener('click', function(){
      var shareData = {
        title: '姐姐教弟弟带小雨帽做运动视频',
        text: '小雨帽陪练频道的亲子居家运动视频清单，含动作拆解与时长编排。',
        url: window.location.href
      };
      if(navigator.share){
        navigator.share(shareData).then(function(){
          toast('已打开分享面板');
        }, function(){
          /* 用户取消，不提示 */
        });
      }else{
        toast('可复制本页链接后发送给家人');
      }
    });
  }

  /* 7. FAQ 折叠 */
  var faqItems = Array.prototype.slice.call(document.querySelectorAll('.faq-item'));
  faqItems.forEach(function(item){
    var q = item.querySelector('.faq-q');
    if(!q) return;
    q.addEventListener('click', function(){
      var isOpen = item.classList.contains('open');
      item.classList.toggle('open', !isOpen);
      q.setAttribute('aria-expanded', !isOpen ? 'true' : 'false');
    });
  });

  /* 8. 反馈弹窗 */
  var modalMask = document.getElementById('modalMask');
  var modalClose = document.getElementById('modalClose');
  var modalSubmit = document.getElementById('modalSubmit');
  var feedbackText = document.getElementById('feedbackText');
  var reportBtn = document.getElementById('reportBtn');

  function openModal(){
    if(!modalMask) return;
    modalMask.classList.add('show');
    if(feedbackText) feedbackText.focus();
  }
  function closeModal(){
    if(!modalMask) return;
    modalMask.classList.remove('show');
    if(reportBtn) reportBtn.focus();
  }
  if(reportBtn) reportBtn.addEventListener('click', openModal);
  if(modalClose) modalClose.addEventListener('click', closeModal);
  if(modalMask){
    modalMask.addEventListener('click', function(e){
      if(e.target === modalMask) closeModal();
    });
  }
  document.addEventListener('keydown', function(e){
    if(e.key === 'Escape' && modalMask && modalMask.classList.contains('show')){
      closeModal();
    }
  });
  if(modalSubmit){
    modalSubmit.addEventListener('click', function(){
      var val = feedbackText ? feedbackText.value.trim() : '';
      if(!val){
        toast('请先填写留言内容');
        if(feedbackText) feedbackText.focus();
        return;
      }
      if(feedbackText) feedbackText.value = '';
      closeModal();
      toast('反馈已收到，感谢你的补充');
    });
  }

  /* 9. 回到顶部 */
  var toTop = document.getElementById('toTop');
  function onScroll(){
    if(!toTop) return;
    if(window.pageYOffset > 320){
      toTop.classList.add('show');
    }else{
      toTop.classList.remove('show');
    }
  }
  window.addEventListener('scroll', onScroll, {passive:true});
  onScroll();
  if(toTop){
    toTop.addEventListener('click', function(){
      window.scrollTo({top:0, behavior:'smooth'});
    });
  }

  /* 初始筛选状态 */
  applyFilters();

})();
