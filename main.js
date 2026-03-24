import { fetchDog, fetchJoke, fetchRandomUser, fetchRandomPost } from './api.js';

document.addEventListener('DOMContentLoaded', () => {
  setupTabs();
  
  // Dog API
  const btnGetDog = document.getElementById('btn-get-dog');
  const btnCopyDog = document.getElementById('btn-copy-dog');
  btnGetDog.addEventListener('click', loadDog);
  btnCopyDog.addEventListener('click', copyDogInfo);

  // Joke API
  const btnGetJoke = document.getElementById('btn-get-joke');
  btnGetJoke.addEventListener('click', loadJoke);

  // User API
  const btnGetUser = document.getElementById('btn-get-user');
  btnGetUser.addEventListener('click', loadUser);

  // Post API
  const btnGetPost = document.getElementById('btn-get-post');
  btnGetPost.addEventListener('click', loadPost);
  
  // Load initial content for visible tab
  loadDog();
});

function setupTabs() {
  const tabBtns = document.querySelectorAll('.tab-btn');
  const tabContents = document.querySelectorAll('.tab-content');

  tabBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      const targetId = btn.getAttribute('data-target');
      
      tabBtns.forEach(b => b.classList.remove('active'));
      tabContents.forEach(c => c.classList.remove('active'));
      
      btn.classList.add('active');
      document.getElementById(targetId).classList.add('active');
      
      // Auto-fetch if empty
      if (targetId === 'joke-tab' && !document.getElementById('joke-punchline').textContent) {
        loadJoke();
      } else if (targetId === 'user-tab' && !document.getElementById('user-photo').src.includes('http')) {
        loadUser();
      } else if (targetId === 'post-tab' && document.getElementById('post-body').textContent === 'Post body formatting will appear here.') {
        loadPost();
      }
    });
  });
}

/** HELPER FUNCTIONS **/
function toggleLoading(loaderId, isVisible, contentEls = []) {
  document.getElementById(loaderId).style.display = isVisible ? 'block' : 'none';
  contentEls.forEach(el => {
    if (el) el.style.display = isVisible ? 'none' : el.dataset.display || 'block';
  });
}

/** DOG API **/
let currentDogUrl = '';
async function loadDog() {
  const imgEL = document.getElementById('dog-image');
  const breedEL = document.getElementById('dog-breed');
  
  imgEL.dataset.display = 'block';
  toggleLoading('dog-loading', true, [imgEL]);
  
  try {
    const data = await fetchDog();
    imgEL.src = data.imageUrl;
    currentDogUrl = data.imageUrl;
    breedEL.textContent = data.breed.charAt(0).toUpperCase() + data.breed.slice(1);
    
    // Wait for image to load before hiding loader
    imgEL.onload = () => {
      toggleLoading('dog-loading', false, [imgEL]);
    };
  } catch (err) {
    console.error(err);
    breedEL.textContent = 'Error loading dog';
    toggleLoading('dog-loading', false);
  }
}

function copyDogInfo() {
  if (currentDogUrl) {
    navigator.clipboard.writeText(currentDogUrl).then(() => {
      const btn = document.getElementById('btn-copy-dog');
      const originalText = btn.textContent;
      btn.textContent = 'Copied!';
      btn.style.backgroundColor = '#10b981';
      setTimeout(() => {
        btn.textContent = originalText;
        btn.style.backgroundColor = '';
      }, 2000);
    });
  }
}

/** JOKE API **/
async function loadJoke() {
  const setupEl = document.getElementById('joke-setup');
  const punchlineEl = document.getElementById('joke-punchline');
  
  setupEl.dataset.display = 'block';
  punchlineEl.dataset.display = 'block';
  toggleLoading('joke-loading', true, [setupEl, punchlineEl]);
  
  try {
    const joke = await fetchJoke();
    setupEl.textContent = joke.setup;
    punchlineEl.textContent = joke.punchline;
    // reset animation
    punchlineEl.style.animation = 'none';
    punchlineEl.offsetHeight; /* trigger reflow */
    punchlineEl.style.animation = null; 
    
    toggleLoading('joke-loading', false, [setupEl, punchlineEl]);
  } catch (err) {
    console.error(err);
    setupEl.textContent = 'Failed to load joke.';
    punchlineEl.textContent = '';
    toggleLoading('joke-loading', false, [setupEl, punchlineEl]);
  }
}

/** USER API **/
async function loadUser() {
  const photo = document.getElementById('user-photo');
  const placeholder = document.getElementById('user-photo-placeholder');
  const details = document.getElementById('user-details');
  
  photo.dataset.display = 'block';
  details.dataset.display = 'flex';
  
  placeholder.style.display = 'block';
  photo.style.display = 'none';
  details.style.display = 'none';
  document.getElementById('user-loading').style.display = 'block';
  
  try {
    const user = await fetchRandomUser();
    
    document.getElementById('user-name').textContent = `${user.name.first} ${user.name.last}`;
    document.getElementById('user-email').textContent = user.email;
    document.getElementById('user-country').textContent = user.location.country;
    document.getElementById('user-age').textContent = user.registered.age + ' years';
    
    photo.src = user.picture.large;
    photo.onload = () => {
      document.getElementById('user-loading').style.display = 'none';
      placeholder.style.display = 'none';
      photo.style.display = 'block';
      details.style.display = 'flex';
      
      // Animate entry
      details.style.animation = 'none';
      details.offsetHeight;
      details.style.animation = 'fadeInUp 0.5s ease forwards';
    };
  } catch (err) {
    console.error(err);
    document.getElementById('user-name').textContent = 'Error loading user';
    document.getElementById('user-loading').style.display = 'none';
    details.style.display = 'flex';
  }
}

/** POST API **/
async function loadPost() {
  const content = document.querySelector('.post-content');
  const commentsCont = document.getElementById('post-comments-container');
  
  content.dataset.display = 'block';
  commentsCont.dataset.display = 'block';
  toggleLoading('post-loading', true, [content, commentsCont]);
  
  try {
    const data = await fetchRandomPost();
    document.getElementById('post-title').textContent = data.post.title;
    document.getElementById('post-body').textContent = data.post.body;
    
    const commentsList = document.getElementById('post-comments');
    commentsList.innerHTML = '';
    
    data.comments.forEach(c => {
      const li = document.createElement('li');
      li.innerHTML = `<strong>${c.email}</strong>: ${c.body}`;
      commentsList.appendChild(li);
    });
    
    toggleLoading('post-loading', false, [content, commentsCont]);
  } catch (err) {
    console.error(err);
    document.getElementById('post-title').textContent = 'Error fetching post';
    toggleLoading('post-loading', false, [content, commentsCont]);
  }
}
