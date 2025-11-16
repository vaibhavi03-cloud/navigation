document.addEventListener('DOMContentLoaded', () => {
  // --- STATE ---
  const state = {
    language: 'en',
    isShopkeeperMode: false,
    products: [],
    selectedProductIds: new Set(),
    path: [],
    activeShopIds: new Set(),
    isCheckoutModalOpen: false,
    isQrModalOpen: false,
    isAddProductModalOpen: false,
    sortKey: 'name',
    sortDirection: 'asc',
    searchQuery: '',
  };

  // --- TRANSLATIONS ---
  const translations = {
    en: { appTitle: 'In-Store Navigator', shopper: 'Shopper', shopkeeper: 'Shopkeeper', floorMapTitle: 'Floor Map', youAreHere: 'You', hoursLabel: 'Hours', statusLabel: 'Status', openStatus: 'Open', closedStatus: 'Closed', manageProducts: 'Manage Products', availableItems: 'Available Items', searchPlaceholder: 'Search for products...', productColumn: 'Product', priceColumn: 'Price', ratingColumn: 'Rating', selectColumn: 'Select', actionColumn: 'Action', yourList: 'Your List', clearAll: 'Clear All', total: 'Total', findRoute: 'Find Route', routeFound: 'Route Found!', checkout: 'Checkout', checkoutTitle: 'Checkout', checkoutMessage: 'Thank you for shopping with us!', items: 'Items', totalAmount: 'Total Amount', paymentMethod: 'Payment Method', paymentPlaceholder: '(Payment system is a placeholder)', confirmPurchase: 'Confirm Purchase', shareTitle: 'Share App Link', shareMessage: 'Scan this code to open the navigator on another device.', addNew: 'Add New', addNewProductTitle: 'Add New Product', productNameLabel: 'Product Name', priceLabel: 'Price', ratingLabel: 'Rating (1-5)', discountLabel: 'Discount (%)', shopLabel: 'Shop', saveProduct: 'Save Product', edit: 'Edit', save: 'Save' },
    kn: { appTitle: 'ಅಂಗಡಿ ನ್ಯಾವಿಗೇಟರ್', shopper: 'ಗ್ರಾಹಕ', shopkeeper: 'ಅಂಗಡಿಯವ', floorMapTitle: 'ನೆಲದ ನಕ್ಷೆ', youAreHere: 'ನೀರು', hoursLabel: 'ಗಂಟೆಗಳು', statusLabel: 'ಸ್ಥಿತಿ', openStatus: 'ತೆರೆದಿದೆ', closedStatus: 'ಮುಚ್ಚಿದೆ', manageProducts: 'ಉತ್ಪನ್ನಗಳನ್ನು ನಿರ್ವಹಿಸಿ', availableItems: 'ಲಭ್ಯವಿರುವ ವಸ್ತುಗಳು', searchPlaceholder: 'ಉತ್ಪನ್ನಗಳಿಗಾಗಿ ಹುಡುಕಿ...', productColumn: 'ಉತ್ಪನ್ನ', priceColumn: 'ಬೆಲೆ', ratingColumn: 'ರೇಟಿಂಗ್', selectColumn: 'ಆಯ್ಕೆ ಮಾಡಿ', actionColumn: 'ಕ್ರಿಯೆ', yourList: 'ನಿಮ್ಮ ಪಟ್ಟಿ', clearAll: 'ಎಲ್ಲವನ್ನು ತೆರವುಗೊಳಿಸಿ', total: 'ಒಟ್ಟು', findRoute: 'ಮಾರ್ಗವನ್ನು ಹುಡುಕಿ', routeFound: 'ಮಾರ್ಗ ಕಂಡುಬಂದಿದೆ!', checkout: 'ಚೆಕ್‌ಔಟ್', checkoutTitle: 'ಚೆಕ್‌ಔಟ್', checkoutMessage: 'ನಮ್ಮೊಂದಿಗೆ ಶಾಪಿಂಗ್ ಮಾಡಿದ್ದಕ್ಕಾಗಿ ಧನ್ಯವಾದಗಳು!', items: 'ವಸ್ತುಗಳು', totalAmount: 'ಒಟ್ಟು ಮೊತ್ತ', paymentMethod: 'ಪಾವತಿ ವಿಧಾನ', paymentPlaceholder: '(ಪಾವತಿ ವ್ಯವಸ್ಥೆಯು ಸ್ಥಳೀಯವಾಗಿದೆ)', confirmPurchase: 'ಖರೀದಿಯನ್ನು ಖಚಿತಪಡಿಸಿ', shareTitle: 'ಅಪ್ಲಿಕೇಶನ್ ಲಿಂಕ್ ಹಂಚಿಕೊಳ್ಳಿ', shareMessage: 'ಮತ್ತೊಂದು ಸಾಧನದಲ್ಲಿ ನ್ಯಾವಿಗೇಟರ್ ತೆರೆಯಲು ಈ ಕೋಡ್ ಅನ್ನು ಸ್ಕ್ಯಾನ್ ಮಾಡಿ.', addNew: 'ಹೊಸದನ್ನು ಸೇರಿಸಿ', addNewProductTitle: 'ಹೊಸ ಉತ್ಪನ್ನವನ್ನು ಸೇರಿಸಿ', productNameLabel: 'ಉತ್ಪನ್ನದ ಹೆಸರು', priceLabel: 'ಬೆಲೆ', ratingLabel: 'ರೇಟಿಂಗ್ (1-5)', discountLabel: 'ರಿಯಾಯಿತಿ (%)', shopLabel: 'ಅಂಗಡಿ', saveProduct: 'ಉತ್ಪನ್ನವನ್ನು ಉಳಿಸಿ', edit: ' ಸಂಪಾದಿಸಿ', save: 'ಉಳಿಸಿ' },
  };
  const t = (k) => translations[state.language][k] || translations.en[k];

  // --- CONSTANTS & DATA ---
  const MAP_WIDTH = 40, MAP_HEIGHT = 30, GRID_CELL_SIZE = 16;
  const START_POINT = { x: 2, y: 16 };
  const SHOPS = [
    { id:1, name:{en:'Fresh Produce',kn:'ತಾಜಾ ಉತ್ಪನ್ನಗಳು'}, x:3,y:3,width:8,height:6, entrance:{x:4,y:6}, color:'bg-green-200 dark:bg-green-800', openTime:'8:00 AM', closeTime:'9:00 PM' },
    { id:2, name:{en:'Bakery',kn:'ಬೇಕರি'}, x:14,y:3,width:6,height:8, entrance:{x:3,y:8}, color:'bg-yellow-200 dark:bg-yellow-800', openTime:'7:00 AM', closeTime:'8:00 PM' },
    { id:3, name:{en:'Dairy & Cheese',kn:'ಡೈರಿ ಮತ್ತು ಚೀಸ್'}, x:23,y:3,width:10,height:5, entrance:{x:5,y:5}, color:'bg-blue-200 dark:bg-blue-800', openTime:'8:00 AM', closeTime:'9:00 PM' },
    { id:4, name:{en:'Butcher Shop',kn:'ಕಟುಕನ ಅಂಗಡಿ'}, x:3,y:18,width:7,height:7, entrance:{x:3,y:0}, color:'bg-red-200 dark:bg-red-800', openTime:'9:00 AM', closeTime:'7:00 PM' },
    { id:5, name:{en:'Frozen Foods',kn:'ಹೆಪ್ಪುಗಟ್ಟಿದ ಆಹಾರಗಳು'}, x:13,y:18,width:12,height:6, entrance:{x:6,y:0}, color:'bg-cyan-200 dark:bg-cyan-800', openTime:'8:00 AM', closeTime:'9:00 PM' },
    { id:6, name:{en:'Checkout',kn:'ಚೆಕ್‌ಔಟ್'}, x:30,y:16,width:7,height:10, entrance:{x:0,y:5}, color:'bg-purple-200 dark:bg-purple-800', openTime:'7:00 AM', closeTime:'10:00 PM' },
    { id:7, name:{en:'Washroom',kn:'ಶೌಚಾಲಯ'}, x:1,y:11,width:4,height:4, entrance:{x:4,y:2}, color:'bg-gray-200 dark:bg-gray-600', openTime:'6:00 AM', closeTime:'11:00 PM' },
    { id:8, name:{en:'Mall Office',kn:'ಮಾಲ್ ಕಚೇರಿ'}, x:30,y:10,width:7,height:4, entrance:{x:0,y:2}, color:'bg-slate-200 dark:bg-slate-700', openTime:'9:00 AM', closeTime:'5:00 PM' },
  ];
  const INITIAL_PRODUCTS = [
    { id:1, name:{en:'Organic Apples',kn:'ಸಾವಯವ ಸೇಬುಗಳು'}, price:3.50, rating:4.8, shopId:1, discount:10 },
    { id:2, name:{en:'Avocados',kn:'ಆವಕಾಡೊಗಳು'}, price:1.75, rating:4.9, shopId:1 },
    { id:3, name:{en:'Sourdough Bread',kn:'ಹುಳಿ ಹಿಟ್ಟಿನ ಬ್ರೆಡ್'}, price:5.20, rating:4.7, shopId:2 },
    { id:4, name:{en:'Croissants',kn:'ಕ್ರೋಸೆಂಟ್‌ಗಳು'}, price:2.50, rating:4.6, shopId:2 },
    { id:5, name:{en:'Cheddar Cheese',kn:'ಚೆಡ್ಡಾರ್ ಚೀಸ್'}, price:8.00, rating:4.5, shopId:3 },
    { id:6, name:{en:'Whole Milk (1L)',kn:'ಸಂಪೂರ್ಣ ಹಾಲು (1L)'}, price:2.10, rating:4.4, shopId:3 },
    { id:7, name:{en:'Organic Greek Yogurt',kn:'ಸಾವಯವ ಗ್ರೀಕ್ ಮೊಸರು'}, price:4.50, rating:4.8, shopId:3, discount:15 },
    { id:8, name:{en:'Ribeye Steak (lb)',kn:'ರಿಬೈ ಸ್ಟೀಕ್ (lb)'}, price:15.99, rating:5.0, shopId:4 },
    { id:9, name:{en:'Ground Beef (lb)',kn:'ಕೊಚ್ಚಿದ ಗೋಮಾಂಸ (lb)'}, price:6.50, rating:4.3, shopId:4 },
    { id:10, name:{en:'Frozen Pizza',kn:'ಹೆಪ್ಪುಗಟ್ಟಿದ ಪಿಜ್ಜಾ'}, price:7.99, rating:4.1, shopId:5 },
    { id:11, name:{en:'Mixed Berries (frozen)',kn:'ಮಿಶ್ರ ಹಣ್ಣುಗಳು (ಹೆಪ್ಪುಗಟ್ಟಿದ)'}, price:6.25, rating:4.7, shopId:5 },
    { id:12, name:{en:'Ice Cream Tub',kn:'ಐಸ್ ಕ್ರೀಮ್ ಟಬ್'}, price:5.50, rating:4.9, shopId:5 },
  ];

  // --- DOM Elements ---
  const headerContainer = document.getElementById('header-container');
  const mapTitle = document.getElementById('map-title');
  const mapContainer = document.getElementById('map-container');
  const itemListContainer = document.getElementById('item-list-container');
  const cartWrapper = document.getElementById('cart-wrapper');
  const cartContainer = document.getElementById('cart-container');
  const modalContainer = document.getElementById('modal-container');

  // --- UTIL ---
  const formatINR = (num) => {
    try {
      return new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR' }).format(num);
    } catch (e) {
      return '₹' + Number(num).toFixed(2);
    }
  };

  // --- SIMPLE PATHFINDING (BFS) ---
  const buildGrid = () => {
    const grid = Array.from({length: MAP_HEIGHT}, () => Array(MAP_WIDTH).fill(1));
    SHOPS.forEach(shop => {
      for (let y = shop.y; y < shop.y + shop.height; y++) {
        for (let x = shop.x; x < shop.x + shop.width; x++) {
          if (y>=0 && x>=0 && y<MAP_HEIGHT && x<MAP_WIDTH) grid[y][x] = 0;
        }
      }
      const ex = shop.x + shop.entrance.x, ey = shop.y + shop.entrance.y;
      if (ey>=0 && ex>=0 && ey<MAP_HEIGHT && ex<MAP_WIDTH) grid[ey][ex] = 1;
    });
    return grid;
  };

  const findPathBFS = (start, end, grid) => {
    const key = (p)=>`${p.x},${p.y}`;
    const q=[start];
    const visited = new Set([key(start)]);
    const prev = {};
    while(q.length){
      const cur = q.shift();
      if(cur.x===end.x && cur.y===end.y) break;
      const neigh = [{x:cur.x+1,y:cur.y},{x:cur.x-1,y:cur.y},{x:cur.x,y:cur.y+1},{x:cur.x,y:cur.y-1}];
      for(const n of neigh){
        if(n.x<0||n.y<0||n.x>=MAP_WIDTH||n.y>=MAP_HEIGHT) continue;
        if(grid[n.y][n.x]===0) continue;
        const k=key(n);
        if(visited.has(k)) continue;
        visited.add(k);
        prev[k]=key(cur);
        q.push(n);
      }
    }
    const endKey = key(end);
    if(!prev[endKey] && !(start.x===end.x && start.y===end.y)) return [];
    const path=[];
    let curKey = endKey;
    while(curKey){
      const [x,y]=curKey.split(',').map(Number);
      path.unshift({x,y});
      curKey = prev[curKey];
    }
    return path;
  };

  // High-level route builder: greedy nearest-shop ordering
  const buildFullPath = (start, targets) => {
    if(!targets.length) return [];
    const grid = buildGrid();
    let remaining = targets.slice();
    let current = { ...start };
    let full=[];
    while(remaining.length){
      let nearest=null, nd=Infinity;
      for(const t of remaining){
        const tx = t.x + t.entrance.x, ty = t.y + t.entrance.y;
        const d = Math.hypot(tx-current.x, ty-current.y);
        if(d<nd){ nd=d; nearest=t;}
      }
      if(!nearest) break;
      const targetPoint = { x: nearest.x + nearest.entrance.x, y: nearest.y + nearest.entrance.y };
      const seg = findPathBFS(current, targetPoint, grid);
      if(seg.length){
        full = full.concat(seg.slice( full.length?1:0 ));
        current = targetPoint;
      }
      remaining = remaining.filter(r=>r.id!==nearest.id);
    }
    if(full.length) full.unshift(start);
    return full;
  };

  // --- RENDER FUNCTIONS ---
  const renderHeader = () => {
    headerContainer.innerHTML = `
      <div class="container mx-auto px-4 lg:px-6 py-4 flex justify-between items-center">
        <div class="flex items-center gap-3">
          <svg class="w-8 h-8 text-blue-500" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 20l-5.447-2.724A1 1 0 013 16.382V5.618a1 1 0 011.447-.894L9 7m0 13l6-3m-6 3V7m6 10l5.447 2.724A1 1 0 0021 16.382V5.618a1 1 0 00-1.447-.894L15 7m-6 13V7m6 10V7m0 0l-6-3m6 3l6-3"></path></svg>
          <h1 class="text-2xl font-bold text-gray-800 dark:text-white">${t('appTitle')}</h1>
        </div>
        <div class="flex items-center space-x-4">
          <button id="language-toggle" class="p-2 w-10 h-10 rounded-full bg-transparent hover:bg-gray-200 dark:hover:bg-gray-700">${state.language==='en'?'ಕ':'EN'}</button>
          <button id="qr-code-btn" class="p-2 rounded-full hover:bg-gray-200 dark:hover:bg-gray-700" aria-label="Show QR Code">QR</button>
          <div id="mode-toggle" class="flex items-center cursor-pointer select-none">
            <span class="mr-3 font-medium ${!state.isShopkeeperMode?'text-blue-500':'text-gray-500 dark:text-gray-400'}">${t('shopper')}</span>
            <div class="relative inline-block w-10 mr-2 align-middle select-none transition duration-200 ease-in">
              <input id="mode-checkbox" type="checkbox" ${state.isShopkeeperMode?'checked':''} class="absolute block w-6 h-6 rounded-full bg-white border-4 appearance-none cursor-pointer"/>
              <label class="toggle-label block overflow-hidden h-6 rounded-full cursor-pointer ${state.isShopkeeperMode? 'bg-green-400':'bg-gray-300'}"></label>
            </div>
            <span class="${state.isShopkeeperMode?'text-green-500':'text-gray-500 dark:text-gray-400'}">${t('shopkeeper')}</span>
          </div>
        </div>
      </div>
    `;
  };

  const isShopOpen = (openTime, closeTime) => {
    try{
      const now = new Date();
      const parseTime = (timeStr) => {
        const date = new Date();
        const [time, period] = timeStr.split(' ');
        let [hours, minutes] = time.split(':').map(Number);
        if(period==='PM' && hours!==12) hours+=12;
        if(period==='AM' && hours===12) hours=0;
        date.setHours(hours, minutes||0, 0, 0);
        return date;
      };
      const o = parseTime(openTime), c = parseTime(closeTime);
      if(c < o) return now >= o || now < c;
      return now >= o && now < c;
    }catch(e){
      return false;
    }
  };

  const renderFloorMap = () => {
    mapTitle.textContent = t('floorMapTitle');
    const pathData = state.path.map((p, i) => `${i===0?'M':'L'} ${p.x * GRID_CELL_SIZE + GRID_CELL_SIZE/2} ${p.y * GRID_CELL_SIZE + GRID_CELL_SIZE/2}`).join(' ');
    const svgParts = [];
    svgParts.push(`<svg width="100%" viewBox="0 0 ${MAP_WIDTH*GRID_CELL_SIZE} ${MAP_HEIGHT*GRID_CELL_SIZE}" class="bg-white dark:bg-gray-800 rounded-lg border">`);
    svgParts.push(`<defs><pattern id="grid" width="${GRID_CELL_SIZE}" height="${GRID_CELL_SIZE}" patternUnits="userSpaceOnUse"><path d="M ${GRID_CELL_SIZE} 0 L 0 0 0 ${GRID_CELL_SIZE}" fill="none" stroke="rgba(229,231,235,0.5)" stroke-width="0.5" /></pattern></defs>`);
    svgParts.push(`<rect width="100%" height="100%" fill="url(#grid)" />`);
    // shops
    SHOPS.forEach(shop => {
      const isCurrentlyOpen = isShopOpen(shop.openTime, shop.closeTime);
      const isActive = state.activeShopIds.has(shop.id);
      svgParts.push(`<g class="${!isCurrentlyOpen ? 'opacity-50' : ''}">`);
      svgParts.push(`<rect x="${shop.x*GRID_CELL_SIZE}" y="${shop.y*GRID_CELL_SIZE}" width="${shop.width*GRID_CELL_SIZE}" height="${shop.height*GRID_CELL_SIZE}" class="${shop.color} opacity-80" />`);
      if(isActive) svgParts.push(`<rect x="${shop.x*GRID_CELL_SIZE}" y="${shop.y*GRID_CELL_SIZE}" width="${shop.width*GRID_CELL_SIZE}" height="${shop.height*GRID_CELL_SIZE}" fill="none" stroke="#F59E0B" stroke-width="2.5" />`);
      svgParts.push(`<rect x="${(shop.x+shop.entrance.x)*GRID_CELL_SIZE}" y="${(shop.y+shop.entrance.y)*GRID_CELL_SIZE}" width="${GRID_CELL_SIZE}" height="${GRID_CELL_SIZE}" class="fill-white dark:fill-gray-600" />`);
      svgParts.push(`<text x="${(shop.x + shop.width/2)*GRID_CELL_SIZE}" y="${(shop.y + shop.height/2)*GRID_CELL_SIZE}" text-anchor="middle" alignment-baseline="central" class="text-xs sm:text-sm font-bold fill-current text-gray-800 dark:text-white pointer-events-none">${shop.name[state.language]}</text>`);
      svgParts.push(`</g>`);
    });
    if(pathData){
      svgParts.push(`<path d="${pathData}" fill="none" stroke="rgb(59 130 246)" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" style="stroke-dasharray:1000;stroke-dashoffset:1000;animation:dash 1s linear forwards" />`);
    }
    // arrow indicator (animated along path) - simple representation: a circle that follows last point
    if(state.path.length){
      const last = state.path[state.path.length-1];
      svgParts.push(`<g transform="translate(${last.x*GRID_CELL_SIZE}, ${last.y*GRID_CELL_SIZE})"><circle cx="${GRID_CELL_SIZE/2}" cy="${GRID_CELL_SIZE/2}" r="${GRID_CELL_SIZE*0.6}" class="fill-blue-500 opacity-20"/><circle cx="${GRID_CELL_SIZE/2}" cy="${GRID_CELL_SIZE/2}" r="${GRID_CELL_SIZE*0.35}" class="fill-blue-500"/><text x="${GRID_CELL_SIZE/2}" y="${GRID_CELL_SIZE/2}" text-anchor="middle" alignment-baseline="central" class="text-xs font-bold fill-white">${t('youAreHere')}</text></g>`);
    } else {
      svgParts.push(`<g transform="translate(${START_POINT.x*GRID_CELL_SIZE}, ${START_POINT.y*GRID_CELL_SIZE})"><circle cx="${GRID_CELL_SIZE/2}" cy="${GRID_CELL_SIZE/2}" r="${GRID_CELL_SIZE*0.75}" class="fill-blue-500 opacity-20"/><circle cx="${GRID_CELL_SIZE/2}" cy="${GRID_CELL_SIZE/2}" r="${GRID_CELL_SIZE*0.4}" class="fill-blue-500"/><text x="${GRID_CELL_SIZE/2}" y="${GRID_CELL_SIZE/2}" text-anchor="middle" alignment-baseline="central" class="text-xs font-bold fill-white">${t('youAreHere')}</text></g>`);
    }
    svgParts.push(`</svg>`);
    mapContainer.innerHTML = svgParts.join('');
  };

  const renderItemList = () => {
    const filteredProducts = !state.isShopkeeperMode && state.searchQuery ? state.products.filter(p=>p.name[state.language].toLowerCase().includes(state.searchQuery.toLowerCase())) : state.products;
    const sortedProducts = [...filteredProducts].sort((a,b)=>{
      const valA = state.sortKey==='name'? a.name[state.language] : a[state.sortKey];
      const valB = state.sortKey==='name'? b.name[state.language] : b[state.sortKey];
      if(valA>valB) return state.sortDirection==='asc'?1: -1;
      if(valA<valB) return state.sortDirection==='asc'?-1:1;
      return 0;
    });

    const sortIcon = (key) => state.sortKey!==key ? '↕' : (state.sortDirection==='asc'? '↑':'↓');

    const createItemCardHTML = (product) => {
      const isSelected = state.selectedProductIds.has(product.id);
      if(state.isShopkeeperMode){
        return `<div class="bg-gray-100 dark:bg-gray-700 rounded-lg p-3 grid grid-cols-5 gap-2 items-center text-sm" data-product-id="${product.id}">
          <span class="col-span-2 font-medium">${product.name[state.language]}</span>
          <span class="text-center">${formatINR(product.price)}</span>
          <span class="text-center">${product.rating.toFixed(1)} ★</span>
          <button data-action="edit" data-id="${product.id}" class="bg-blue-500 text-white rounded px-2 py-1 justify-self-end">${t('edit')}</button>
        </div>`;
      }
      const discountedPrice = product.discount ? product.price * (1 - product.discount/100) : product.price;
      return `<div data-action="toggle" data-product-id="${product.id}" class="rounded-lg p-3 grid grid-cols-5 gap-2 items-center cursor-pointer transition-all ${isSelected ? 'bg-blue-100 dark:bg-blue-900 ring-2 ring-blue-500' : 'bg-gray-50 dark:bg-gray-700 hover:bg-gray-100 dark:hover:bg-gray-600'}">
        <div class="col-span-2 pointer-events-none"><p class="font-medium text-gray-800 dark:text-white">${product.name[state.language]}</p>${product.discount?`<span class="text-xs text-green-600 dark:text-green-400">-${product.discount}%</span>`:''}</div>
        <div class="text-center pointer-events-none"><p class="font-semibold ${product.discount?'text-green-600 dark:text-green-400':'text-gray-700 dark:text-gray-300'}">${formatINR(discountedPrice)}</p>${product.discount?`<p class="text-xs text-gray-500 line-through">${formatINR(product.price)}</p>`:''}</div>
        <div class="text-center text-yellow-500 flex items-center justify-center gap-1 pointer-events-none"><span>${product.rating.toFixed(1)}</span><svg class="w-4 h-4" fill="currentColor" viewBox="0 0 20 20"><path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z"></path></svg></div>
        <div class="flex justify-end pointer-events-none"><input type="checkbox" ${isSelected?'checked':''} readonly class="h-5 w-5 rounded border-gray-300 text-blue-600 focus:ring-blue-500 cursor-pointer" /></div>
      </div>`;
    };

    itemListContainer.innerHTML = `
      <div class="flex justify-between items-center mb-4">
        <h2 class="text-xl font-bold text-gray-700 dark:text-gray-300">${state.isShopkeeperMode? t('manageProducts') : t('availableItems')}</h2>
        ${state.isShopkeeperMode? `<button id="add-product-btn" class="bg-green-500 hover:bg-green-600 text-white font-semibold py-1 px-3 rounded-lg text-sm">${t('addNew')}</button>`:''}
      </div>
      ${!state.isShopkeeperMode? `<div class="relative mb-4"><span class="absolute inset-y-0 left-0 flex items-center pl-3"><svg class="w-5 h-5 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"></path></svg></span><input type="text" id="search-input" placeholder="${t('searchPlaceholder')}" value="${state.searchQuery}" class="w-full pl-10 pr-4 py-2 border rounded-lg bg-gray-50 dark:bg-gray-700 dark:border-gray-600"/></div>`:''}
      <div class="grid grid-cols-5 gap-2 text-sm font-semibold text-gray-500 dark:text-gray-400 mb-2 px-4">
        <div class="col-span-2 cursor-pointer" data-sort="name">${t('productColumn')} ${sortIcon('name')}</div>
        <div class="text-center cursor-pointer" data-sort="price">${t('priceColumn')} ${sortIcon('price')}</div>
        <div class="text-center cursor-pointer" data-sort="rating">${t('ratingColumn')} ${sortIcon('rating')}</div>
        <div class="text-right">${state.isShopkeeperMode? t('actionColumn') : t('selectColumn')}</div>
      </div>
      <div class="space-y-2 max-h-80 overflow-y-auto pr-2">${sortedProducts.map(createItemCardHTML).join('')}</div>
    `;
  };

  const renderCart = () => {
    const selectedProducts = state.products.filter(p=>state.selectedProductIds.has(p.id));
    if(selectedProducts.length===0){ cartWrapper.classList.add('hidden'); return; }
    cartWrapper.classList.remove('hidden');
    const totalCost = selectedProducts.reduce((s,p)=> s + (p.discount? p.price*(1-p.discount/100):p.price),0);
    cartContainer.innerHTML = `
      <div class="flex justify-between items-center mb-3"><h3 class="text-lg font-bold text-gray-700 dark:text-gray-300">${t('yourList')}</h3><button id="clear-cart-btn" class="text-sm text-gray-500 hover:text-red-500">${t('clearAll')}</button></div>
      <ul class="space-y-1 mb-4 max-h-40 overflow-y-auto pr-2">${selectedProducts.map(p=>`<li class="flex justify-between text-sm"><span>${p.name[state.language]}</span><span>${formatINR(p.discount? p.price*(1-p.discount/100):p.price)}</span></li>`).join('')}</ul>
      <div class="border-t pt-3 flex justify-between font-bold"><span>${t('total')}</span><span>${formatINR(totalCost)}</span></div>
      <div class="mt-4 grid grid-cols-1 sm:grid-cols-2 gap-3">
        <button id="find-route-btn" class="w-full text-white font-semibold py-2 px-4 rounded-lg bg-blue-500 hover:bg-blue-600">${t('findRoute')}</button>
        <button id="checkout-btn" class="w-full bg-indigo-500 hover:bg-indigo-600 text-white font-semibold py-2 px-4 rounded-lg">${t('checkout')}</button>
      </div>
    `;
  };

  const generateQrCodeSvg = (size=200) => {
    // Simple decorative QR-like SVG (not a real QR); good for prototype/demo.
    const box = 8;
    let path='';
    for(let i=0;i<size/box;i++){
      for(let j=0;j<size/box;j++){
        if(Math.random()>0.6) path += `M${i*box},${j*box}h${box}v${box}h-${box}z `;
      }
    }
    return `<svg width="${size}" height="${size}" viewBox="0 0 ${size} ${size}"><rect width="${size}" height="${size}" fill="white"/><path d="${path}" fill="black"/></svg>`;
  };

  const renderModals = () => {
    const selectedProducts = state.products.filter(p=>state.selectedProductIds.has(p.id));
    const totalCost = selectedProducts.reduce((s,p)=> s + (p.discount? p.price*(1-p.discount/100):p.price),0);
    modalContainer.innerHTML = `
      <div class="modal ${state.isCheckoutModalOpen?'is-open':''}" data-modal-id="checkout"><div class="panel bg-white dark:bg-gray-800 rounded-2xl shadow-xl p-6" onclick="event.stopPropagation()"><button data-action="close-modal" class="absolute top-4 right-4 text-gray-400">✕</button><h2 class="text-2xl font-bold text-center mb-2">${t('checkoutTitle')}</h2><p class="text-center text-gray-500 mb-6">${t('checkoutMessage')}</p><div class="bg-gray-100 dark:bg-gray-700 rounded-lg p-4 mb-6"><div class="flex justify-between mb-2"><span>${t('items')} (${selectedProducts.length})</span><span>${formatINR(totalCost)}</span></div><div class="flex justify-between text-lg font-bold"><span>${t('totalAmount')}</span><span>${formatINR(totalCost)}</span></div></div><div class="text-center"><h3 class="font-semibold mb-3">${t('paymentMethod')}</h3><p class="text-sm text-gray-400 mt-4">${t('paymentPlaceholder')}</p></div><button data-action="close-modal" id="confirm-purchase" class="w-full mt-6 bg-indigo-600 text-white font-bold py-3 rounded-lg">${t('confirmPurchase')}</button></div></div>

      <div class="modal ${state.isQrModalOpen?'is-open':''}" data-modal-id="qr"><div class="panel bg-white dark:bg-gray-800 rounded-2xl shadow-xl p-6" onclick="event.stopPropagation()"><button data-action="close-modal" class="absolute top-4 right-4 text-gray-400">✕</button><h2 class="text-2xl font-bold text-center mb-4">${t('shareTitle')}</h2><div class="flex justify-center mb-4"><div class="p-2 bg-white rounded-lg">${generateQrCodeSvg()}</div></div><p class="text-center text-sm">${t('shareMessage')}</p><input type="text" readonly value="${window.location.href}" class="w-full mt-4 bg-gray-100 text-center text-xs p-2 rounded-lg" onfocus="this.select()" /></div></div>

      <div class="modal ${state.isAddProductModalOpen?'is-open':''}" data-modal-id="addProduct"><div class="panel bg-white dark:bg-gray-800 rounded-2xl shadow-xl p-6" onclick="event.stopPropagation()"><button data-action="close-modal" class="absolute top-4 right-4 text-gray-400">✕</button><h2 class="text-2xl font-bold text-center mb-6">${t('addNewProductTitle')}</h2>
        <form id="add-product-form" class="space-y-4">
          <div><label class="block text-sm font-medium">${t('productNameLabel')}</label><input type="text" name="name" required class="mt-1 block w-full p-2 border rounded-md bg-gray-50 dark:bg-gray-700"></div>
          <div class="grid grid-cols-2 gap-4"><div><label>${t('priceLabel')}</label><input type="number" name="price" step="0.01" required class="mt-1 w-full p-2 border rounded-md bg-gray-50 dark:bg-gray-700"></div><div><label>${t('ratingLabel')}</label><input type="number" name="rating" step="0.1" min="1" max="5" required class="mt-1 w-full p-2 border rounded-md bg-gray-50 dark:bg-gray-700"></div></div>
          <div class="grid grid-cols-2 gap-4"><div><label>${t('discountLabel')}</label><input type="number" name="discount" min="0" max="100" class="mt-1 w-full p-2 border rounded-md bg-gray-50 dark:bg-gray-700"></div><div><label>${t('shopLabel')}</label><select name="shopId" required class="mt-1 w-full p-2 border rounded-md bg-gray-50 dark:bg-gray-700">${SHOPS.map(s=>`<option value="${s.id}">${s.name[state.language]}</option>`).join('')}</select></div></div>
          <button type="submit" class="w-full mt-6 bg-indigo-600 text-white font-bold py-3 rounded-lg">${t('saveProduct')}</button>
        </form>
      </div></div>
    `;
  };

  const render = () => {
    renderHeader(); renderFloorMap(); renderItemList(); renderCart(); renderModals();
    document.body.classList.toggle('modal-open', state.isCheckoutModalOpen||state.isQrModalOpen||state.isAddProductModalOpen);
  };

  // --- EVENT HANDLERS ---
  const handleAddNewProduct = () => {
    const form = document.getElementById('add-product-form'); if(!form) return;
    const fd = new FormData(form);
    const name = fd.get('name')?.toString().trim();
    const price = parseFloat(fd.get('price'));
    const rating = parseFloat(fd.get('rating'));
    const shopId = parseInt(fd.get('shopId'),10);
    const discount = fd.get('discount')? parseFloat(fd.get('discount')): undefined;
    if(!name || isNaN(price) || isNaN(rating) || isNaN(shopId)) return;
    const nid = state.products.length? Math.max(...state.products.map(p=>p.id))+1 : 1;
    const newProduct = { id: nid, name: { en: name, kn: name }, price, rating, shopId };
    if(!isNaN(discount)) newProduct.discount = discount;
    state.products.push(newProduct);
    handleModal('addProduct', false);
  };

  const handleModal = (modal, open) => {
    if(modal==='checkout') state.isCheckoutModalOpen = open;
    if(modal==='qr') state.isQrModalOpen = open;
    if(modal==='addProduct') state.isAddProductModalOpen = open;
    render();
  };

  // voice helper
  const speak = (text) => {
    try{
      const msg = new SpeechSynthesisUtterance(text);
      window.speechSynthesis.cancel();
      msg.rate = 1;
      msg.pitch = 1;
      window.speechSynthesis.speak(msg);
    }catch(e){}
  };

  const setupEventListeners = () => {
    document.body.addEventListener('click', (e)=>{
      const target = e.target.closest('[data-action], [data-sort], #mode-toggle, #language-toggle, #qr-code-btn, #add-product-btn, #find-route-btn, #clear-cart-btn, #checkout-btn, .modal, #confirm-purchase, [data-product-id], [data-action="edit"]');
      if(!target) return;
      if(target.id === 'language-toggle'){ state.language = state.language==='en'?'kn':'en'; render(); }
      if(target.id === 'mode-toggle' || target.id==='mode-checkbox'){ state.isShopkeeperMode = !state.isShopkeeperMode; state.searchQuery=''; render(); }
      if(target.id === 'qr-code-btn') handleModal('qr', true);
      if(target.id === 'add-product-btn') handleModal('addProduct', true);

      const sortKey = target.dataset.sort;
      if(sortKey){
        if(state.sortKey===sortKey) state.sortDirection = state.sortDirection==='asc'?'desc':'asc';
        else { state.sortKey = sortKey; state.sortDirection = 'asc'; }
        renderItemList();
      }

      // toggle selection
      const productId = parseInt(target.closest('[data-product-id]')?.dataset.productId, 10);
      const action = target.dataset.action;
      if(action === 'toggle' && productId){
        if(state.selectedProductIds.has(productId)) state.selectedProductIds.delete(productId);
        else state.selectedProductIds.add(productId);
        state.path = []; state.activeShopIds.clear(); render();
      }

      if(target.id === 'find-route-btn'){
        const selected = state.products.filter(p=> state.selectedProductIds.has(p.id));
        const shopIds = new Set(selected.map(p=>p.shopId));
        const targets = SHOPS.filter(s=> shopIds.has(s.id));
        state.path = buildFullPath(START_POINT, targets);
        state.activeShopIds = new Set(targets.map(t=>t.id));
        // voice: announce route
        if(state.path.length){
          const shopNames = targets.map(t=>t.name[state.language]).join(', ');
          speak(`Route created. Visit: ${shopNames}`);
        } else speak('No path found to selected shops.');
        render();
      }

      if(target.id === 'clear-cart-btn'){ state.selectedProductIds.clear(); state.path = []; state.activeShopIds.clear(); render(); }
      if(target.id === 'checkout-btn') handleModal('checkout', true);
      if(action === 'close-modal' || target.classList.contains('modal')){ 
        const modalEl = target.closest('.modal');
        if(modalEl) handleModal(modalEl.dataset.modalId, false);
      }
      if(target.id === 'confirm-purchase'){
        // simple confirmation flow
        handleModal('checkout', false);
        speak('Thank you for your purchase.');
        alert('Purchase confirmed — demo checkout (no payment).');
        state.selectedProductIds.clear(); state.path=[]; state.activeShopIds.clear(); render();
      }

      if(target.dataset.action === 'edit' && target.dataset.id){
        const id = parseInt(target.dataset.id,10);
        const prod = state.products.find(p=>p.id===id);
        if(!prod) return;
        const name = prompt('Edit product name', prod.name[state.language]);
        if(name) prod.name.en = prod.name.kn = name;
        const price = prompt('Edit price (INR)', prod.price);
        if(price && !isNaN(parseFloat(price))) prod.price = parseFloat(price);
        render();
      }
    });

    document.body.addEventListener('input', (e)=>{
      if(e.target.id === 'search-input'){ state.searchQuery = e.target.value; renderItemList(); }
    });

    document.body.addEventListener('submit', (e)=>{
      if(e.target.id === 'add-product-form'){ e.preventDefault(); handleAddNewProduct(); }
    });
  };

  const init = () => {
    state.products = JSON.parse(JSON.stringify(INITIAL_PRODUCTS));
    setupEventListeners();
    render();
  };

  init();
});
