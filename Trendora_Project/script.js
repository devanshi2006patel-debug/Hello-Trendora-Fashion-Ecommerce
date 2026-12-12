const PRODUCTS = [
  {id:"women-top",name:"Women Top",category:"Women",price:799,image:"women top.jpg",description:"A versatile everyday top designed to bring comfort and effortless style to your wardrobe.",rating:4.8},
  {id:"men-shirt",name:"Men Shirt",category:"Men",price:999,image:"Men shirt.jpg",description:"A smart casual shirt that works beautifully for everyday wear and relaxed occasions.",rating:4.6},
  {id:"kids-wear",name:"Kids Wear",category:"Kids",price:599,image:"kids wear.jpg",description:"Comfortable and cheerful everyday wear made for little ones on the move.",rating:4.7},
  {id:"handbag",name:"Handbag",category:"Accessories",price:1299,image:"bag.jpg",description:"A stylish everyday handbag with a versatile look to complement your outfits.",rating:4.9}
];
const readStore=(key,fallback=[])=>{try{return JSON.parse(localStorage.getItem(key))??fallback}catch{return fallback}};
let cart=readStore("cart").map(item=>{
  const match=PRODUCTS.find(product=>product.id===item.id||product.name===item.name);
  return match?{...match,...item,id:match.id,image:item.image||match.image,price:Number(item.price)||match.price,quantity:Math.max(1,Number(item.quantity)||1)}:item;
}).filter(item=>item.id);
let wishlist=readStore("wishlist").map(item=>{
  const match=PRODUCTS.find(product=>product.id===item.id||product.name===item.name);
  return match?{...match,...item,id:match.id,image:item.image||match.image,price:Number(item.price)||match.price}:item;
}).filter(item=>item.id);
let reviews=readStore("trendoraReviews",{});
let activeCategory="all";
let toastTimer;

function saveCart(){localStorage.setItem("cart",JSON.stringify(cart))}
function saveWishlist(){localStorage.setItem("wishlist",JSON.stringify(wishlist))}
function money(value){return Number(value).toLocaleString("en-IN")}
function getProduct(id){return PRODUCTS.find(p=>p.id===id)}
function notify(message){const toast=document.getElementById("toast");if(!toast)return;toast.textContent=message;toast.classList.add("show");clearTimeout(toastTimer);toastTimer=setTimeout(()=>toast.classList.remove("show"),2200)}
function closeMenu(){document.getElementById("mainNav")?.classList.remove("open")}
function scrollToCart(){document.getElementById("cart")?.scrollIntoView({behavior:"smooth"})}

function addToCartById(id){
  const product=getProduct(id);if(!product)return;
  const found=cart.find(item=>item.id===id);
  if(found)found.quantity+=1;else cart.push({id:product.id,name:product.name,price:product.price,image:product.image,quantity:1});
  saveCart();renderCart();renderOrderSummary();notify(product.name+" added to cart");
}
function changeQuantity(id,change){
  const item=cart.find(p=>p.id===id);if(!item)return;
  item.quantity+=change;if(item.quantity<=0)cart=cart.filter(p=>p.id!==id);
  saveCart();renderCart();renderOrderSummary();
}
function removeProduct(id){cart=cart.filter(p=>p.id!==id);saveCart();renderCart();renderOrderSummary();notify("Item removed from cart")}
function clearCart(){if(!cart.length){notify("Your cart is already empty");return}cart=[];saveCart();renderCart();renderOrderSummary();notify("Cart cleared")}
function renderCart(){
  const container=document.getElementById("cart-items");if(!container)return;
  const count=cart.reduce((sum,item)=>sum+item.quantity,0);
  const subtotal=cart.reduce((sum,item)=>sum+item.price*item.quantity,0);
  document.getElementById("cart-count").textContent=count;
  document.getElementById("subtotal").textContent=money(subtotal);
  document.getElementById("total-price").textContent=money(subtotal);
  if(!cart.length){container.innerHTML='<p class="empty-state">Your cart is empty. Add something you love!</p>';return}
  container.innerHTML=cart.map(item=>`
    <div class="cart-item">
      <img src="${escapeHTML(item.image)}" alt="${escapeHTML(item.name)}">
      <div><h3>${escapeHTML(item.name)}</h3><p>₹${money(item.price)} each</p>
        <div class="quantity-controls"><button onclick="changeQuantity('${item.id}',-1)" aria-label="Decrease quantity">−</button><strong>${item.quantity}</strong><button onclick="changeQuantity('${item.id}',1)" aria-label="Increase quantity">+</button></div>
      </div>
      <button class="remove-btn" onclick="removeProduct('${item.id}')">Remove</button>
    </div>`).join("");
}
function toggleWishlist(id){
  const product=getProduct(id);if(!product)return;
  const exists=wishlist.some(item=>item.id===id);
  wishlist=exists?wishlist.filter(item=>item.id!==id):[...wishlist,{id:product.id,name:product.name,price:product.price,image:product.image}];
  saveWishlist();renderWishlist();updateWishlistButtons();notify(exists?"Removed from wishlist":"Added to wishlist");
}
function updateWishlistButtons(){
  document.querySelectorAll(".product-card").forEach(card=>{
    const button=card.querySelector(".heart-btn");if(!button)return;
    const active=wishlist.some(item=>item.id===card.dataset.id);
    button.classList.toggle("active",active);button.textContent=active?"♥":"♡";
  });
  document.getElementById("wishlist-count").textContent=wishlist.length;
}
function renderWishlist(){
  const box=document.getElementById("wishlistItems");if(!box)return;
  if(!wishlist.length){box.innerHTML='<p class="empty-state">Your wishlist is empty. Tap ♡ on a product to save it here.</p>';updateWishlistButtons();return}
  box.innerHTML=wishlist.map(item=>`
    <article class="wishlist-card"><img src="${escapeHTML(item.image)}" alt="${escapeHTML(item.name)}"><div><h3>${escapeHTML(item.name)}</h3><p>₹${money(item.price)}</p><div class="wishlist-actions"><button onclick="addToCartById('${item.id}')">Add to Cart</button><button onclick="toggleWishlist('${item.id}')">Remove</button></div></div></article>`).join("");
  updateWishlistButtons();
}
function showWishlist(){document.getElementById("wishlistSection")?.scrollIntoView({behavior:"smooth"})}

function filterCategory(category,button){
  activeCategory=category;
  document.querySelectorAll(".filter-chip").forEach(chip=>chip.classList.remove("active"));
  if(button)button.classList.add("active");
  else document.querySelectorAll(".filter-chip").forEach(chip=>{if(chip.textContent.toLowerCase()===category)chip.classList.add("active");if(category==="all"&&chip.textContent==="All")chip.classList.add("active")});
  applyFilters();
}
function searchProduct(){applyFilters()}
function applyFilters(){
  const term=(document.getElementById("search")?.value||"").trim().toLowerCase();
  let visible=0;
  document.querySelectorAll(".product-card").forEach(card=>{
    const categoryMatch=activeCategory==="all"||card.dataset.category===activeCategory;
    const searchMatch=card.dataset.name.toLowerCase().includes(term);
    const show=categoryMatch&&searchMatch;card.hidden=!show;if(show)visible++;
  });
  document.getElementById("noProducts").hidden=visible!==0;
}
function sortProducts(order){
  const grid=document.getElementById("productGrid");const cards=[...grid.querySelectorAll(".product-card")];
  cards.sort((a,b)=>{
    if(order==="low")return Number(a.dataset.price)-Number(b.dataset.price);
    if(order==="high")return Number(b.dataset.price)-Number(a.dataset.price);
    if(order==="name")return a.dataset.name.localeCompare(b.dataset.name);
    return PRODUCTS.findIndex(p=>p.id===a.dataset.id)-PRODUCTS.findIndex(p=>p.id===b.dataset.id);
  });
  cards.forEach(card=>grid.appendChild(card));
}

function renderOrderSummary(){
  const box=document.getElementById("order-summary");if(!box)return;
  if(!cart.length){box.innerHTML="<p>Your cart is empty.</p>";return}
  const total=cart.reduce((sum,item)=>sum+item.price*item.quantity,0);
  box.innerHTML=cart.map(item=>`<p>${escapeHTML(item.name)} × ${item.quantity} <strong style="float:right">₹${money(item.price*item.quantity)}</strong></p>`).join("")+`<p class="summary-total">Total <strong style="float:right">₹${money(total)}</strong></p>`;
}
function goToCheckout(){
  if(!cart.length){notify("Please add a product to your cart first");return}
  renderOrderSummary();document.getElementById("checkout").scrollIntoView({behavior:"smooth"});
}
function placeOrder(event){
  event.preventDefault();
  if(!cart.length){notify("Your cart is empty");scrollToCart();return}
  const name=document.getElementById("customerName").value.trim();
  const mobile=document.getElementById("mobile").value.trim();
  const email=document.getElementById("email").value.trim();
  const house=document.getElementById("house").value.trim();
  const city=document.getElementById("city").value.trim();
  const state=document.getElementById("state").value.trim();
  const pincode=document.getElementById("pincode").value.trim();
  if(!/^[0-9]{10}$/.test(mobile)){notify("Enter a valid 10-digit mobile number");return}
  if(!/^[0-9]{6}$/.test(pincode)){notify("Enter a valid 6-digit pincode");return}
  const order={id:"TRD"+Date.now().toString().slice(-8),date:new Date().toLocaleString("en-IN"),customer:{name,mobile,email,address:`${house}, ${city}, ${state} - ${pincode}`},items:cart.map(item=>({...item})),total:cart.reduce((sum,item)=>sum+item.price*item.quantity,0)};
  const orders=readStore("trendoraOrders",[]);orders.push(order);localStorage.setItem("trendoraOrders",JSON.stringify(orders));
  cart=[];saveCart();renderCart();renderOrderSummary();
  document.getElementById("checkout").hidden=true;
  document.getElementById("cart").hidden=true;
  document.getElementById("products").hidden=true;
  document.getElementById("wishlistSection").hidden=true;
  document.getElementById("order-id").textContent="Order ID: "+order.id;
  document.getElementById("confirmed-order-details").textContent=`${order.items.length} product type(s) • Total ₹${money(order.total)} • Delivery address: ${order.customer.address}`;
  document.getElementById("order-confirmation").hidden=false;
  document.getElementById("order-confirmation").scrollIntoView({behavior:"smooth"});
  document.getElementById("checkoutForm").reset();
}
function continueShopping(){
  ["checkout","cart","products","wishlistSection"].forEach(id=>document.getElementById(id).hidden=false);
  document.getElementById("order-confirmation").hidden=true;
  document.getElementById("home").scrollIntoView({behavior:"smooth"});
}

function openProductDetails(id){
  const p=getProduct(id);if(!p)return;
  const productReviews=reviews[id]||[];
  const average=productReviews.length?(productReviews.reduce((sum,r)=>sum+r.rating,0)/productReviews.length).toFixed(1):p.rating.toFixed(1);
  document.getElementById("modalContent").innerHTML=`
    <div class="modal-product-layout">
      <img src="${escapeHTML(p.image)}" alt="${escapeHTML(p.name)}">
      <div class="modal-product-copy"><p class="eyebrow">${p.category.toUpperCase()} COLLECTION</p><h2 id="modalProductName">${escapeHTML(p.name)}</h2><div class="rating">★★★★★ <small>${average} / 5 (${productReviews.length} reviews)</small></div><div class="modal-price">₹${money(p.price)}</div><p>${escapeHTML(p.description)}</p><p style="margin-top:12px">✓ Quality fashion pick<br>✓ Easy to style<br>✓ Demo store product</p><button class="btn" style="margin-top:18px" onclick="addToCartById('${p.id}')">ADD TO CART</button></div>
    </div>
    <div class="review-list"><h3>Customer Reviews</h3>${productReviews.length?productReviews.map(r=>`<div class="review-item"><strong>${escapeHTML(r.name)} <span>${"★".repeat(r.rating)}${"☆".repeat(5-r.rating)}</span></strong>${escapeHTML(r.comment)}</div>`).join(""):'<p class="empty-state">No customer reviews yet. Be the first to review this product.</p>'}</div>
    <form class="review-form" onsubmit="submitReview(event,'${p.id}')"><h3>Write a Review</h3><input id="reviewName" maxlength="35" placeholder="Your name" required><select id="reviewRating" aria-label="Rating"><option value="5">★★★★★ - Excellent</option><option value="4">★★★★ - Very Good</option><option value="3">★★★ - Good</option><option value="2">★★ - Fair</option><option value="1">★ - Poor</option></select><textarea id="reviewComment" maxlength="300" placeholder="Share your experience..." required></textarea><button class="btn" type="submit">SUBMIT REVIEW</button></form>`;
  const modal=document.getElementById("productModal");modal.classList.add("open");modal.setAttribute("aria-hidden","false");document.body.style.overflow="hidden";
}
function submitReview(event,id){
  event.preventDefault();
  const name=document.getElementById("reviewName").value.trim();const rating=Number(document.getElementById("reviewRating").value);const comment=document.getElementById("reviewComment").value.trim();
  if(!name||!comment)return;
  reviews[id]=reviews[id]||[];reviews[id].push({name,rating,comment,date:new Date().toISOString()});localStorage.setItem("trendoraReviews",JSON.stringify(reviews));openProductDetails(id);notify("Thank you for your review!");
}
function closeProductDetails(){const modal=document.getElementById("productModal");modal.classList.remove("open");modal.setAttribute("aria-hidden","true");document.body.style.overflow=""}
function closeModalFromBackdrop(event){if(event.target.id==="productModal")closeProductDetails()}
document.addEventListener("keydown",event=>{if(event.key==="Escape")closeProductDetails()});

function escapeHTML(value){return String(value??"").replace(/[&<>"']/g,char=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[char]))}
function updateAccount(){
  const user=readStore("loggedInUser",null);const box=document.getElementById("userAccount");if(!box)return;
  if(user&&user.name){box.innerHTML=`<span class="welcome-user">Hi, ${escapeHTML(user.name.split(" ")[0])}</span> <button class="btn btn-small" onclick="logoutUser()">Logout</button>`}
}
function logoutUser(){localStorage.removeItem("loggedInUser");location.reload()}

document.addEventListener("DOMContentLoaded",()=>{
  document.getElementById("checkoutForm")?.addEventListener("submit",placeOrder);
  document.getElementById("menuToggle")?.addEventListener("click",()=>document.getElementById("mainNav").classList.toggle("open"));
  renderCart();renderWishlist();renderOrderSummary();updateAccount();updateWishlistButtons();
});
