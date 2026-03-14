let archive = JSON.parse(localStorage.getItem('kinetic_wall')) || [];

function pushToWall() {
    const text = document.getElementById('quote-input').value;
    const file = document.getElementById('image-input').files[0];

    if (!text && !file) return;

    if (file) {
        const reader = new FileReader();
        reader.onload = (e) => spawn(text, e.target.result);
        reader.readAsDataURL(file);
    } else {
        spawn(text, null);
    }
}

function spawn(text, img) {
    const data = {
        id: 'id-' + Date.now(),
        text: text,
        img: img,
        // Posisi awal acak
        x: Math.random() * (window.innerWidth - 300),
        y: Math.random() * (window.innerHeight - 300) + 100,
        // Kecepatan gerak otomatis (Vektor)
        vx: (Math.random() - 0.5) * 1, 
        vy: (Math.random() - 0.5) * 1
    };

    archive.push(data);
    localStorage.setItem('kinetic_wall', JSON.stringify(archive));
    render(data);

    document.getElementById('quote-input').value = '';
    document.getElementById('image-input').value = '';
}

function render(data) {
    const div = document.createElement('div');
    div.className = 'item';
    div.id = data.id;
    
    div.innerHTML = `
        <button class="del-btn" onclick="erase('${data.id}')">✕</button>
        ${data.text ? `<p>${data.text}</p>` : ''}
        ${data.img ? `<img src="${data.img}">` : ''}
    `;

    // State untuk animasi gerak
    let posX = data.x;
    let posY = data.y;
    let velX = data.vx;
    let velY = data.vy;
    let isDragging = false;

    function move() {
        if (!isDragging) {
            posX += velX;
            posY += velY;

            // Pantulan di pinggir layar
            if (posX <= 0 || posX >= window.innerWidth - 250) velX *= -1;
            if (posY <= 100 || posY >= window.innerHeight - 150) velY *= -1;

            div.style.left = posX + 'px';
            div.style.top = posY + 'px';
        }
        requestAnimationFrame(move);
    }

    // Fitur Drag and Drop
    div.onmousedown = (e) => {
        isDragging = true;
        div.style.cursor = 'grabbing';
        let shiftX = e.clientX - div.getBoundingClientRect().left;
        let shiftY = e.clientY - div.getBoundingClientRect().top;

        document.onmousemove = (e) => {
            posX = e.clientX - shiftX;
            posY = e.clientY - shiftY;
            div.style.left = posX + 'px';
            div.style.top = posY + 'px';
        };

        document.onmouseup = () => {
            document.onmousemove = null;
            isDragging = false;
            div.style.cursor = 'grab';
        };
    };

    document.getElementById('canvas').appendChild(div);
    requestAnimationFrame(move);
}

function erase(id) {
    archive = archive.filter(a => a.id !== id);
    localStorage.setItem('kinetic_wall', JSON.stringify(archive));
    document.getElementById(id).remove();
}

// Jalankan memori yang tersimpan
archive.forEach(render);