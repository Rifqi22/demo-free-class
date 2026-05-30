const basemapStreet = 'https://basemap.mapid.io/styles/street-2d-building/style.json?key=69a8edeffdb1d3dbc8b3022c';

// Inisialisasi peta dengan gaya street dan koordinat awal di Bandung
const map = new maplibregl.Map({
    container:'map', // ID elemen HTML tempat peta akan ditampilkan
    style: basemapStreet, // Gaya peta yang digunakan
    center: [107.605743, -6.916823], // Koordinat pusat peta (longitude, latitude)
    zoom: 12 // Tingkat zoom awal peta
})


const loadData = async () => {

    const url_apartemen = 'https://geoserver.mapid.io/layers_new/get_layer?api_key=7b8019aa264248e89e3fd5b27253132f&layer_id=69ace1b8643f7636a769ce7c&project_id=69ab9fb96c69e6252868efaf'


    const apartemenResponse = await fetch(url_apartemen);

    const aparetemenData = await apartemenResponse.json();

    // Menambahkan data apartemen ke peta
    map.addSource('apartemen', {
        type: 'geojson',
        data: aparetemenData,
    });

    map.addLayer({
        id: 'apartemen-layer',
        source: 'apartemen',
        type: 'circle',
        paint:{
            'circle-color': '#F227F5',
            'circle-radius': 5,
            'circle-stroke-width': 1,
            'circle-stroke-color': '#000000'
        },
        layout:{
            'visibility': 'visible'
        }
    })
}

map.on('load', () =>{
    loadData();
})

// Fungsi untuk mengubah gaya peta ke gaya satelit
window.updateStyleToSatellite = ()=>{
    map.setStyle(basemapSatellite);
    loadData(); // Memanggil fungsi loadData untuk memuat ulang data setelah mengubah gaya peta
}
// Fungsi untuk mengubah gaya peta ke gaya dark
window.updateStyleToDark = ()=>{
    map.setStyle(basemapDark)
    loadData(); // Memanggil fungsi loadData untuk memuat ulang data setelah mengubah gaya peta

}
// Fungsi untuk mengubah gaya peta ke gaya street
window.updateStyleToStreet = ()=>{
    map.setStyle(basemapStreet)
    loadData(); // Memanggil fungsi loadData untuk memuat ulang data setelah mengubah gaya peta

}


// Fungsi toggle layer apartemen
window.toggleLayerApartemen = () =>{
    const visibility = map.getLayoutProperty('apartemen-layer', 'visibility')
   
    // ketika diklik keadaannya mati, maka layer dibuat nyala, begitu juga sebaliknya
    const nextState = visibility === 'visible' ? 'none' : 'visible'; // Menentukan status berikutnya berdasarkan status saat ini


    console.log('visibility', visibility);
    console.log('nextState', nextState);
    map.setLayoutProperty('apartemen-layer', 'visibility', nextState); // Mengubah properti layout untuk layer apartemen sesuai dengan status berikutnya
}


// Fungsi untuk mengubah warna layer apartemen
window.setPaintApartemen = (value)=> { // Mengubah properti paint untuk layer apartemen dengan warna yang dipilih
    map.setPaintProperty('apartemen-layer', 'circle-color', value);
}

// Fungsi untuk mengubah opacity layer apartemen
window.setPaintOpacityApartemen = (value)=>{
    map.setPaintProperty('apartemen-layer', 'circle-opacity', value);
}

// Fungsi untuk filter data apartemen berdasarkan kecamatan
window.filterApartemenKecamatan = (value)=>{
        if (value === 'all') map.setFilter('apartemen-layer', null);
        else map.setFilter('apartemen-layer', [
            '==',
            ['get', 'KECAMATAN'], // Mengambil nilai properti 'KECAMATAN' dari properti apartemen
            value // Nilai kecamatan yang dipilih untuk filter
        ],
    )
}

map.on('click', 'apartemen-layer', (event)=>{




    // Mendapatkan koordinat klik dan properti fitur yang diklik
    const coordinates = event.lngLat;
    const features = event.features[0].properties;




    // Menampilkan informasi fitur yang diklik di konsol untuk verifikasi
    console.log('FEATURES', features);
    console.log('COORDINATES', coordinates);
    console.log('HASIL EVEN CLICK', event);




    // Membuat konten HTML untuk popup berdasarkan properti fitur
    const html = `
        <div>
            <h1> Informasi Apartemen </h1>
            <p> Nama Apartemen : ${features.NAMA}</p>
            <p> Alamat : ${features.ALAMAT}</p>
        </div>
    `




    new maplibregl.Popup() // Membuat popup baru
    .setHTML(html) // Mengatur konten HTML untuk popup
    .setLngLat(coordinates) // Mengatur posisi popup berdasarkan koordinat klik
    .addTo(map); // Menambahkan popup ke peta
});

