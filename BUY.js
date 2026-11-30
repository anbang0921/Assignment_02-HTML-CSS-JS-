// 商品區
const PRODUCTS = [
  {
    id: "p1",
    name: "Ms.BO 藍芽無線耳機",
    originalPrice: 6590,
    price: 4390,
    stock: 10,
    image: "images/headphones.svg",
    description: "阿波產出的原味耳機 香噴噴"
  },
  {
    id: "p2",
    name: "Wooting 87HE",
    originalPrice: 13990,
    price: 8750,
    stock: 8,
    image: "images/keyboard.svg",
    description: "打Osu!或FPS遊戲必備磁軸鍵盤"
  },
  {
    id: "p3",
    name: "雷殘 有線滑鼠",
    originalPrice: 999,
    price: 1,
    stock: 7,
    image: "images/mouse.svg",
    description: "就這價格 炸了都要誇他響"
  },
  {
    id: "p4",
    name: "ChineseSPY RTX-5090",
    originalPrice: 38999,
    price: 24999,
    stock: 5,
    image: "images/5090.jpg",
    description: "來自中國的5090顯卡 經由某婦人手中轉售"
  },
  {
    id: "p5",
    name: "武功秘笈一套",
    originalPrice: 999999,
    price: 99,
    stock: 1,
    image: "images/GODbooks.jpg",
    description: "愈練此功，必先自宮。若不自宮，亦可練功。"
  }
];

const CART_STORAGE_KEY = "bang_shop_cart";
let cart = []; // 空購物車
let currentId = null; // 商品編號

// 抓取 HTML 頁面上的區塊與按鈕
const viewProducts = document.getElementById("view-products");
const viewDetail = document.getElementById("view-detail");
const viewCart = document.getElementById("view-cart");

const productGrid = document.getElementById("product-grid");
const productDetail = document.getElementById("product-detail");
const cartList = document.getElementById("cart-list");
const cartActions = document.getElementById("cart-actions");
const promoBox = document.getElementById("promo-box");
const promoInput = document.getElementById("promo-input");
const promoMsg = document.getElementById("promo-message");
const cartSummary = document.getElementById("cart-summary");
const cartTotal = document.getElementById("cart-total");
const oldTotal = document.getElementById("cart-original-total");
const discountInfo = document.getElementById("cart-discount-info");
const cartCount = document.getElementById("cart-count");
const cartFooterText = document.getElementById("cart-footer-text");

const bottomShop = document.getElementById("bottom-shop");
const bottomCart = document.getElementById("bottom-cart");
const bottomBack = document.getElementById("bottom-back");
const bottomContinue = document.getElementById("bottom-continue");
const bottomClear = document.getElementById("bottom-clear-cart");
const bottomPromo = document.getElementById("bottom-apply-promo");
const bottomCheckout = document.getElementById("bottom-checkout");
const homeLink = document.getElementById("home-link");

function saveCart() {
  localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(cart));
}

// 把購物車清單和資料讀回來 F5時不消失
function loadCart() { 
  const saved = localStorage.getItem(CART_STORAGE_KEY);
  if (saved === null) {
      return;
  }

  try {
    const parsed = JSON.parse(saved);
    if (Array.isArray(parsed)) {
        cart = parsed;
    }
  } 
  catch (err) {
      cart = [];
  }
}

// 用商品編號 id 從 PRODUCTS 裡找出對應的商品
function getProduct(id) {
  for (let i=0; i < PRODUCTS.length ; i++) {
    if (PRODUCTS[i].id === id) {
        return PRODUCTS[i];
    }
  }

  return null;
}

// 查詢某個商品目前在購物車裡有幾件
function getCartQty(id) {
  for (let i=0; i < cart.length ; i++) {
    if (cart[i].id === id) {
        return cart[i].quantity;
    }
  }

  return 0;
}

// 計算某個商品的剩餘庫存
function getStock(id) {
  const product = getProduct(id);
  if (product === null) {
      return 0;
  }

  const remain = product.stock - getCartQty(id); // 總庫存-購物車內的數量
  if (remain < 0) {
      return 0;
  } 
  else {
      return remain;
  }
}

// 計算購物車內所有商品的總件數
function getTotalQty() {
  let sum = 0;
  for (let i=0; i < cart.length ; i++) {
      sum = sum + cart[i].quantity;
  }

  return sum;
}

// 計算購物車還沒打87折前的總金額
function getSubtotal() {
  let sum = 0;

  for (let i=0; i < cart.length ; i++) {
    const product = getProduct(cart[i].id);
    if (product !== null) {
        sum = sum + product.price * cart[i].quantity;
    }
  }

  return sum;
}

// 計算最終總金額 滿3件以上打87折然後四捨五入 否則原價
function getFinalTotal() {
  const subtotal = getSubtotal();

  if (getTotalQty() >= 3) {
      return Math.round(subtotal * 0.87);
  } 
  else {
      return subtotal;
  }

}

// 將商品加入購物車並更新畫面
function addToCart(id) {
  if (getStock(id) <= 0) {
    return;
  }

  let found = false;
  for (let i=0; i < cart.length ; i++) {
    if (cart[i].id === id) {
        cart[i].quantity += 1;
        found = true;
        break;
    }
  }

  if (found === false) {
      cart.push({ id: id, quantity: 1 });
  }

  saveCart();
  renderAll();

}

// 增或減購物車內某商品的數量
function updateQty(id, change) {
  if (change > 0 && getStock(id) <= 0) {
      return;
  }

  for (let i=0 ; i < cart.length ; i++) {
    if (cart[i].id === id) {
        cart[i].quantity = cart[i].quantity + change;
        if (cart[i].quantity <= 0) {
            removeItem(id);
            return;
        }
        break;
    }
  }

  saveCart();
  renderAll();

}

// 直接把某個商品從購物車移除
function removeItem(id) {
  const newCart = [];

  for (let i=0 ; i < cart.length ; i++) {
    if (cart[i].id !== id) {
        newCart.push(cart[i]);
    }
  }

  cart = newCart;
  saveCart();
  renderAll();

}

// 一鍵清空購物車 按下後會先跳出確認視窗
function clearCart() {
  if (cart.length === 0) {
      return;
  }
  const ok = confirm("您真的要清空全部嗎?"); // 會跳出確認視窗
  if (ok === false) {
      return;
  }

  cart = [];
  promoInput.value = "";
  promoMsg.textContent = "";
  saveCart();
  renderAll();

}

// 優惠碼套用按鈕 不影響金額
function applyPromo() {
  const code = promoInput.value;
  if (code === "") {
      promoMsg.textContent = "請先輸入優惠碼";
  } 
  else {
      promoMsg.textContent = "優惠碼「" + code + "」無效";
  }

}

// 按下結帳按鈕時確認總金額 確認後提示結帳成功並清空購物車
function checkout() {
  if (cart.length === 0) {
      return;
  }

  const total = getFinalTotal();
  const ok = confirm("確認結帳？本次總金額為 " + total + "元");
  if (ok === false) {
      return;
  }

  alert("結帳成功！總金額 " + total + "元，感謝您的購買！");
  cart = [];
  promoInput.value = "";
  promoMsg.textContent = "";
  saveCart();
  renderAll();

}

// 切換頁面
function showView(name) {

  viewProducts.classList.add("hidden");
  viewDetail.classList.add("hidden");
  viewCart.classList.add("hidden");

  bottomShop.classList.remove("active");
  bottomCart.classList.remove("active");

  if (name === "products") {
      viewProducts.classList.remove("hidden");
      bottomShop.classList.add("active");
  } 
  else if (name === "detail") {
      viewDetail.classList.remove("hidden");
      bottomShop.classList.add("active");
  } 
  else if (name === "cart") {
      viewCart.classList.remove("hidden");
      bottomCart.classList.add("active");
  }

}

// 將所有商品卡片畫到商品區畫面上
function renderProducts() {
  productGrid.textContent = "";

  for (let i=0 ; i < PRODUCTS.length ; i++) {
    const p = PRODUCTS[i];
    const remain = getStock(p.id);
    const isSoldOut = remain === 0;

    const card = document.createElement("article");
    card.classList.add("product-card");

    const img = document.createElement("img");
    img.setAttribute("src", p.image);
    img.setAttribute("alt", p.name);

    const info = document.createElement("div");
    info.classList.add("product-info");

    const nameEl = document.createElement("h3");
    nameEl.classList.add("product-name");
    nameEl.textContent = p.name;

    const meta = document.createElement("div");
    meta.classList.add("product-meta");

    const priceGroup = document.createElement("div");
    priceGroup.classList.add("price-group");

    const oldPriceEl = document.createElement("span");
    oldPriceEl.classList.add("original-price");
    oldPriceEl.textContent = p.originalPrice + "元";

    const priceEl = document.createElement("span");
    priceEl.classList.add("price");
    priceEl.textContent = p.price + "元";

    const stockTag = document.createElement("span");
    stockTag.classList.add("stock-tag");
    if (isSoldOut) {
        stockTag.classList.add("sold-out");
        stockTag.textContent = "Sold Out";
    }
    else {
        stockTag.textContent = "庫存: " + remain;
    }

    priceGroup.appendChild(oldPriceEl);
    priceGroup.appendChild(priceEl);
    meta.appendChild(priceGroup);
    meta.appendChild(stockTag);
    info.appendChild(nameEl);
    info.appendChild(meta);
    card.appendChild(img);
    card.appendChild(info);

    card.addEventListener("click", function () {
        currentId = p.id;
        renderDetail();
        showView("detail");
      }
    );

    productGrid.appendChild(card);

  }
}

// 把點選的商品詳細資料畫到詳細頁上
function renderDetail() {
  if (currentId === null) {
      return;
  }

  const p = getProduct(currentId);
  if (p === null) {
      return;
  }

  const remain = getStock(p.id);
  const isSoldOut = remain === 0;

  productDetail.textContent = "";

  const img = document.createElement("img");
  img.setAttribute("src", p.image);
  img.setAttribute("alt", p.name);

  const body = document.createElement("div");
  body.classList.add("detail-body");

  const title = document.createElement("h2");
  title.textContent = p.name;

  const priceGroup = document.createElement("div");
  priceGroup.classList.add("detail-price-group");

  const oldPriceEl = document.createElement("span");
  oldPriceEl.classList.add("detail-original-price");
  oldPriceEl.textContent = p.originalPrice + "元";

  const priceEl = document.createElement("p");
  priceEl.classList.add("detail-price");
  priceEl.textContent = p.price + "元";

  const descEl = document.createElement("p");
  descEl.classList.add("detail-desc");
  descEl.textContent = p.description;

  const stockWrap = document.createElement("p");
  const stockTag = document.createElement("span");
  stockTag.classList.add("stock-tag");

  const addBottom = document.createElement("button");
  addBottom.setAttribute("type", "button");
  addBottom.classList.add("primary-bottom");
  addBottom.setAttribute("id", "bottom-add-to-cart");

  if (isSoldOut) {
      stockTag.classList.add("sold-out");
      stockTag.textContent = "Sold Out";
      addBottom.setAttribute("disabled", "true"); // 使其不能用
      addBottom.textContent = "賣光了!";
  }
  else {
      stockTag.textContent = "剩餘庫存: " + remain;
      addBottom.textContent = "加入購物車";
      addBottom.addEventListener("click", function () {
          addToCart(p.id);
        }
      );
  }

  priceGroup.appendChild(oldPriceEl);
  priceGroup.appendChild(priceEl);
  stockWrap.appendChild(stockTag);

  body.appendChild(title);
  body.appendChild(priceGroup);
  body.appendChild(descEl);
  body.appendChild(stockWrap);
  body.appendChild(addBottom);

  productDetail.appendChild(img);
  productDetail.appendChild(body);

}

// 把購物車內的商品清單 一鍵清空 優惠碼與總金額畫到購物車頁面上
function renderCart() {
  cartList.textContent = "";

  if (cart.length === 0) {
      const emptyBox = document.createElement("div");
      emptyBox.classList.add("empty-state");
      emptyBox.textContent = "您的購物車目前是空的。";
      cartList.appendChild(emptyBox);

      cartActions.classList.add("hidden");
      promoBox.classList.add("hidden");
      cartSummary.classList.add("hidden");
      cartFooterText.textContent = "您尚未選購商品";
      return;
  }

  for (let i=0 ; i < cart.length ; i++) {
    const item = cart[i];
    const p = getProduct(item.id);
    if (p === null) {
        continue;
    }

    const remain = getStock(p.id);
    const subtotal = p.price * item.quantity;

    const row = document.createElement("div");
    row.classList.add("cart-item");

    const left = document.createElement("div");
    left.classList.add("cart-item-left");

    const img = document.createElement("img");
    img.setAttribute("src", p.image);
    img.setAttribute("alt", p.name);

    const textBox = document.createElement("div");

    const nameEl = document.createElement("h3");
    nameEl.textContent = p.name;

    const subEl = document.createElement("p");
    subEl.classList.add("subtitle");
    subEl.textContent = "單價 " + p.price + "元 · 小計：" + subtotal + "元";

    const controls = document.createElement("div");
    controls.classList.add("cart-controls");

    const decBottom = document.createElement("button");
    decBottom.setAttribute("type", "button");
    decBottom.classList.add("qty-bottom");
    decBottom.textContent = "-";

    const qtyEl = document.createElement("span");
    qtyEl.classList.add("qty-value");
    qtyEl.textContent = item.quantity;

    const incBottom = document.createElement("button");
    incBottom.setAttribute("type", "button");
    incBottom.classList.add("qty-bottom");
    incBottom.textContent = "+";
    if (remain === 0) {
        incBottom.setAttribute("disabled", "true");
    }

    const removeBottom = document.createElement("button");
    removeBottom.setAttribute("type", "button");
    removeBottom.classList.add("remove-bottom");
    removeBottom.textContent = "移除";

    decBottom.addEventListener("click", function () {
        updateQty(p.id, -1);
      }
    );
    incBottom.addEventListener("click", function () {
        updateQty(p.id, 1);
      }
    );
    removeBottom.addEventListener("click", function () {
        removeItem(p.id);
      }
    );

    textBox.appendChild(nameEl);
    textBox.appendChild(subEl);
    left.appendChild(img);
    left.appendChild(textBox);

    controls.appendChild(decBottom);
    controls.appendChild(qtyEl);
    controls.appendChild(incBottom);
    controls.appendChild(removeBottom);

    row.appendChild(left);
    row.appendChild(controls);

    cartList.appendChild(row);

  }

  const totalQty = getTotalQty();
  const subtotal = getSubtotal();
  const finalTotal = getFinalTotal();

  if (totalQty >= 3) {
      discountInfo.textContent = "已達 3 件(含以上)，全單享 87 折優惠！";
      discountInfo.classList.add("active");
      oldTotal.textContent = subtotal + "元";
      oldTotal.classList.remove("hidden");
  }
  else {
      const need = 3 - totalQty;
      discountInfo.textContent = "再買 " + need + " 件即可享全部 87 折優惠！";
      discountInfo.classList.remove("active");
      oldTotal.classList.add("hidden");
  }

  cartTotal.textContent = finalTotal + "元";
  cartFooterText.textContent = "感謝您的蒞臨!";
  cartActions.classList.remove("hidden");
  promoBox.classList.remove("hidden");
  cartSummary.classList.remove("hidden");

}

// 更新整個網站的畫面
function renderAll() {
  cartCount.textContent = getTotalQty();
  renderProducts();
  renderDetail();
  renderCart();
}

// 綁定按鈕的點擊事件
bottomShop.addEventListener("click", function () {
    showView("products");
  }
);
homeLink.addEventListener("click", function () {
    showView("products");
  }
);
bottomBack.addEventListener("click", function () {
    showView("products");
  }
);
bottomContinue.addEventListener("click", function () {
    showView("products");
  }
);
bottomCart.addEventListener("click", function () {
    showView("cart");
  }
);
bottomClear.addEventListener("click", clearCart);
bottomPromo.addEventListener("click", applyPromo);
bottomCheckout.addEventListener("click", checkout);

// 網頁打開時先顯示初始畫面
loadCart();
renderAll();

// 手很痠 