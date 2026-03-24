export async function fetchDog() {
  const response = await fetch('https://dog.ceo/api/breeds/image/random');
  if (!response.ok) throw new Error('Failed to fetch dog image');
  const data = await response.json();
  
  // Extract breed from URL
  // Example URL: https://images.dog.ceo/breeds/hound-afghan/n02088537_2508.jpg
  let breed = 'Unknown';
  try {
    const parts = data.message.split('/');
    const breedPart = parts[parts.indexOf('breeds') + 1];
    breed = breedPart.split('-').reverse().join(' '); // 'hound-afghan' -> 'afghan hound'
  } catch (e) {
    console.warn("Could not parse breed from URL");
  }

  return { imageUrl: data.message, breed };
}

export async function fetchJoke() {
  const response = await fetch('https://official-joke-api.appspot.com/random_joke');
  if (!response.ok) throw new Error('Failed to fetch joke');
  return await response.json();
}

export async function fetchRandomUser() {
  const response = await fetch('https://randomuser.me/api/');
  if (!response.ok) throw new Error('Failed to fetch user');
  const data = await response.json();
  return data.results[0];
}

export async function fetchRandomPost() {
  const postId = Math.floor(Math.random() * 100) + 1; // 1 to 100
  const postRes = await fetch(`https://dummyjson.com/posts/${postId}`);
  if (!postRes.ok) throw new Error('Failed to fetch post');
  const post = await postRes.json();

  const commentsRes = await fetch(`https://dummyjson.com/posts/${postId}/comments`);
  const commentsData = commentsRes.ok ? await commentsRes.json() : { comments: [] };
  
  const comments = commentsData.comments.map(c => ({
    email: c.user.username,
    body: c.body
  }));

  return { post, comments };
}
