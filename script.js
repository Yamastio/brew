/* Mr. Brew by Nancynesia. Legacy storage keys preserve journals on the original host. */
(function () {
  'use strict';

  const fmt = sec => Math.floor(sec / 60) + ':' + String(Math.floor(sec % 60)).padStart(2, '0');
  function stage(t, pourRatio, id, en, noteId, noteEn = noteId) {
    return {t, label:fmt(t), pourRatio, temp:pourRatio ? 'hot' : null, text:{id,en}, note:{id:noteId,en:noteEn}};
  }
  function longImmersion(bypass = false) {
    const finish = bypass
      ? ['Setelah tiris, angkat Switch. Tambah 30–50 g air panas ke cangkir sesuai selera','Once drained, lift the Switch. Add 30–50 g hot water to the cup to taste']
      : ['Setelah tiris, angkat Switch, putar server perlahan dan sajikan','Once drained, lift the Switch, gently swirl the server and serve'];
    return [
      {...stage(0,1,'Tutup Switch, masukkan kopi dan tuang air seduh','Close the Switch, add coffee and pour the brewing water','Imersi','Immersion'),sw:'Tutup'},
      {...stage(15,0,'Aduk perlahan 5 kali hingga semua bubuk basah','Stir gently five times to wet all grounds','Imersi','Immersion'),sw:'Tutup'},
      {...stage(60,0,'Biarkan kopi terendam tanpa diaduk','Leave to steep undisturbed','Imersi','Immersion'),sw:'Tutup'},
      {...stage(180,0,'Aduk perlahan 2 kali, lalu diamkan','Stir gently twice, then let steep','Imersi','Immersion'),sw:'Tutup'},
      {...stage(300,0,'Buka Switch','Open the Switch','Biarkan air menetes','Let the coffee drain'),sw:'Buka'},
      {...stage(330,0,...finish,'Estimasi selesai 5:30–6:30','Estimated finish 5:30–6:30'),sw:'Buka'},
      {...stage(390,0,bypass?'Setelah tiris, sajikan dengan total 30–50 g air tambahan':'Sajikan setelah tiris',bypass?'Once drained, serve with 30–50 g extra water in total':'Serve once drained','Estimasi selesai','Estimated finish'),sw:'Buka'}
    ];
  }
  const bloom = (weight, seconds) => stage(0,weight,'Basahi semua bubuk, putar V60 perlahan','Wet the grounds and gently swirl',`Bloom ${seconds} dtk`,`Bloom ${seconds}s`);
  const drain = t => stage(t,0,'Putar V60 perlahan, biarkan air turun','Gently swirl and let drain','Drawdown');
  const serve = t => stage(t,0,'Angkat V60 dan sajikan','Lift the V60 and serve','Target waktu','Target time');
  function fourSix(balance, strength) {
    const first = {sweet:15,balanced:20,acidic:25}[balance];
    const count = {lightBody:1,regular:2,strong:3}[strength];
    return [stage(0,first,'Basahi seluruh bubuk kopi','Wet all the grounds','Bloom'),
      stage(45,40-first,'Tuang memutar hingga 40%','Pour in circles to 40%','Rasa','Balance'),
      ...Array.from({length:count},(_,i)=>stage(90+i*45,60/count,'Tuang setelah air surut','Pour once the bed drains','Kekuatan','Strength')),
      serve(90+(count-1)*45+30)];
  }
  const RECIPES = {
    v60: {
      name: { id: 'V60 Klasik', en: 'Classic V60' },
      description: { id: 'V60 biasa · 3 tuangan, gilingan sedang, 92°C.', en: 'Standard V60 · 3 pours, medium grind, 92°C.' },
      brewer: 'V60', totalRatio: 15, hotRatio: 15, hotTemp: 92, endTime: 150,
      steps: [
        { t: 0, label: '0:00', text: { id: 'Basahi seluruh bubuk kopi', en: 'Wet all the grounds' }, pourRatio: 3, temp: 'hot', note: { id: 'Bloom 30 detik', en: '30-second bloom' } },
        { t: 30, label: '0:30', text: { id: 'Tuang memutar dari tengah', en: 'Pour in circles from the center' }, pourRatio: 6, temp: 'hot', note: { id: 'Tuangan kedua', en: 'Second pour' } },
        { t: 75, label: '1:15', text: { id: 'Tuang sisa air perlahan', en: 'Slowly pour the remaining water' }, pourRatio: 6, temp: 'hot', note: { id: 'Tuangan akhir', en: 'Final pour' } },
        { t: 105, label: '1:45', text: { id: 'Biarkan air menetes sampai habis', en: 'Let the coffee finish draining' }, note: { id: 'Drawdown', en: 'Drawdown' } },
        { t: 150, label: '2:30', text: { id: 'Angkat V60 dan sajikan', en: 'Lift the V60 and serve' }, note: { id: 'Target waktu', en: 'Target time' } }
      ]
    },
    kasuya: {
      name:'4:6 Method', author:'Tetsu Kasuya', brewer:'V60', totalRatio:15, hotTemp:92,
      description:{id:'Gilingan kasar. Atur rasa dan kekuatan seduhan.',en:'Coarse grind. Adjust balance and strength.'},
      steps:fourSix('balanced','strong'), get endTime(){return this.steps.at(-1).t;}
    },
    ultimate: {
      name:'Ultimate V60', author:'James Hoffmann', brewer:'V60', totalRatio:16.5, hotTemp:98, endTime:210,
      description:{id:'Gilingan sedang-halus. Tuang bertahap hingga 60%, lalu 100%.',en:'Medium-fine grind. Pour to 60%, then 100%.'},
      steps:[bloom(12,45),stage(45,48,'Tuang hingga 60% pada 1:15','Reach 60% by 1:15','Tuang cepat','Fast pour'),
        stage(75,40,'Tuang lebih pelan hingga 1:45','Slow the pour until 1:45','Tuangan akhir','Final pour'),
        stage(105,0,'Aduk sekali ke tiap arah','Stir once in each direction','Aduk','Stir'),drain(115),serve(210)]
    },
    oneCup: {
      name:'Better 1 Cup V60', author:'James Hoffmann', brewer:'V60', totalRatio:16.5, hotTemp:98, endTime:180,
      description:{id:'Gilingan sedang-halus. Lima tuangan sama besar untuk satu cangkir.',en:'Medium-fine grind. Five equal pours for one cup.'},
      steps:[bloom(1,45),...[45,65,85,105].map(t=>stage(t,1,'Tuang memutar selama 10 detik','Pour in circles for 10 seconds','Tuang bertahap','Pulse pour')),drain(115),serve(180)]
    },
    lance: {
      name:'1-2-1', author:'Lance Hedrick', brewer:'V60', totalRatio:17, hotTemp:95, endTime:210,
      description:{id:'Gilingan sedang-kasar. Bloom dua menit, lalu satu tuangan panjang.',en:'Medium-coarse grind. Two-minute bloom, then one continuous pour.'},
      steps:[bloom(3,120),stage(120,14,'Tuang sisa air dengan aliran stabil','Pour the remaining water steadily','Tuangan utama','Main pour'),drain(165),serve(210)]
    },
    iced: {
      name:'Japanese Iced Coffee', brewer:'V60', totalRatio:16, hotTemp:96, endTime:150,
      description:{id:'Gilingan agak halus. Seduh langsung di atas es (40%).',en:'Medium-fine grind. Brew directly over ice (40%).'},
      steps:[bloom(2,45),stage(45,4,'Tuang memutar perlahan','Pour slowly in circles','Tuangan kedua','Second pour'),
        stage(80,3.6,'Tuang sisa air panas','Pour the remaining hot water','Tuangan akhir','Final pour'),drain(105),
        stage(150,0,'Angkat V60, putar teko hingga es larut','Lift the V60 and swirl until the ice melts','Sajikan','Serve')]
    },
    immersion: {
      name:'Full Immersion Switch', dose:16, grind:25, totalRatio:13.1, hotTemp:97, finishFrom:270, endTime:330, yieldMl:'178–185',
      description:{id:'16 g kopi · 210 g air · 25 klik · 97°C. Estimasi hasil 178–185 ml.',en:'16 g coffee · 210 g water · 25 clicks · 97°C. Estimated yield: 178–185 ml.'},
      steps:[
        {...stage(0,1,'Tutup switch, masukkan kopi, lalu tuang seluruh air','Close the switch, add coffee, then pour all the water','Imersi','Immersion'),sw:'Tutup'},
        {...stage(15,0,'Aduk perlahan 3 kali','Stir gently three times','Imersi','Immersion'),sw:'Tutup'},
        {...stage(180,0,'Aduk perlahan sekali','Stir gently once','Imersi','Immersion'),sw:'Tutup'},
        {...stage(240,0,'Buka switch','Open the switch','Biarkan air menetes','Let the coffee drain'),sw:'Buka'},
        {...stage(270,0,'Cek aliran. Jika sudah selesai, sajikan','Check the flow. Serve when drained','Estimasi selesai 4:30–5:30','Estimated finish 4:30–5:30'),sw:'Buka'},
        {...stage(330,0,'Angkat Switch setelah aliran berhenti dan sajikan','Remove the Switch once drained and serve','Estimasi selesai','Estimated finish'),sw:'Buka'}
      ]
    },
    bold: {
      name:'Bold Immersion Switch', dose:16, grind:24, totalRatio:12, hotTemp:98, finishFrom:330, endTime:390, yieldMl:'160–168',
      description:{id:'16 g kopi · 192 g air · 24 klik · 98°C. Lebih pekat, untuk pencinta kopi pahit.',en:'16 g coffee · 192 g water · 24 clicks · 98°C. A stronger cup for fans of bitterness.'},
      steps:longImmersion()
    },
    americano: {
      name:'Switch Americano Style', dose:16, grind:24, totalRatio:10, hotTemp:98, finishFrom:330, endTime:390,
      description:{id:'16 g kopi · 160 g air seduh · 24 klik · 98°C. Tambah 30–50 g air panas di cangkir.',en:'16 g coffee · 160 g brewing water · 24 clicks · 98°C. Add 30–50 g hot water in the cup.'},
      steps:longImmersion(true)
    },
    hybrid: {
      name: { id: 'Hybrid Method', en: 'Hybrid Method' },
      description: { id: 'Perkolasi dulu, imersi di tuangan akhir.', en: 'Percolate first, finish with immersion.' },
      totalRatio: 15, hotRatio: 6, coolTemp: 70, endTime: 120,
      steps: [
        { t: 0, label: '0:00', text: { id: 'Tuang perlahan', en: 'Pour gently' }, pourRatio: 3, sw: 'Buka', temp: 'hot', note: { id: 'Perkolasi', en: 'Percolation' } },
        { t: 30, label: '0:30', text: { id: 'Lanjutkan tuangan', en: 'Continue pouring' }, pourRatio: 3, sw: 'Buka', temp: 'hot', note: { id: 'Perkolasi', en: 'Percolation' } },
        { t: 60, label: '~1:00', text: { id: 'Campur {room} ml air suhu ruang ke sisa air di teko', en: 'Mix {room} ml room-temperature water into remaining kettle water' }, ratio: null, sw: 'Buka', temp: 'cool', note: { id: 'Turunkan suhu', en: 'Lower temperature' } },
        { t: 75, label: '1:15', text: { id: 'Tutup switch, tuang sisa air', en: 'Close the switch, pour remaining water' }, pourRatio: 9, sw: 'Tutup', temp: 'cool', note: { id: 'Imersi', en: 'Immersion' } },
        { t: 105, label: '1:45', text: { id: 'Buka switch, biarkan air turun', en: 'Open the switch and let the water drain' }, ratio: 15, sw: 'Buka', temp: null, note: { id: 'Drawdown', en: 'Drawdown' } },
        { t: 120, label: '2:00', text: { id: 'Selesai — sajikan', en: 'Finished — serve' }, ratio: 15, sw: '', temp: null, note: { id: 'Target waktu', en: 'Target time' } }
      ]
    },
    newHybrid: {
      name: { id: 'New Hybrid Method', en: 'New Hybrid Method' },
      description: { id: 'Imersi singkat, lalu tuang bertahap.', en: 'A short immersion, followed by pulse pours.' },
      totalRatio: 15, hotRatio: 10, coolTemp: 75, endTime: 210,
      steps: [
        { t: 0, label: '0:00', text: { id: 'Tuang hingga semua bubuk basah', en: 'Pour until all grounds are saturated' }, pourRatio: 2.25, sw: 'Tutup', temp: 'hot', note: { id: 'Imersi', en: 'Immersion' } },
        { t: 40, label: '0:40', text: { id: 'Buka switch, lanjutkan tuangan', en: 'Open the switch and continue pouring' }, pourRatio: 3.75, sw: 'Buka', temp: 'hot', note: { id: 'Perkolasi', en: 'Percolation' } },
        { t: 90, label: '1:30', text: { id: 'Tuang lagi', en: 'Pour again' }, pourRatio: 4, sw: 'Buka', temp: 'hot', note: { id: 'Perkolasi', en: 'Percolation' } },
        { t: 110, label: '~1:50', text: { id: 'Campur {room} ml air suhu ruang ke sisa air di teko', en: 'Mix {room} ml room-temperature water into remaining kettle water' }, ratio: null, sw: 'Buka', temp: 'cool', note: { id: 'Turunkan suhu', en: 'Lower temperature' } },
        { t: 130, label: '2:10', text: { id: 'Tutup switch, tuang sisa air', en: 'Close the switch, pour remaining water' }, pourRatio: 5, sw: 'Tutup', temp: 'cool', note: { id: 'Imersi', en: 'Immersion' } },
        { t: 165, label: '2:45', text: { id: 'Buka switch, biarkan air turun', en: 'Open the switch and let the water drain' }, ratio: 15, sw: 'Buka', temp: null, note: { id: 'Drawdown', en: 'Drawdown' } },
        { t: 210, label: '3:30', text: { id: 'Selesai — sajikan', en: 'Finished — serve' }, ratio: 15, sw: '', temp: null, note: { id: 'Target waktu', en: 'Target time' } }
      ]
    }
  };

  const COPY = {
    id: {
      includeNotes:'Sertakan catatan rasa pribadi',saveCard:'Unduh PNG',sendCard:'Bagikan',recipeQR:'QR resep',customQR:'QR resep termasuk nama dan semua langkah pribadi',cardFallback:'Unduh PNG untuk dibagikan dari galeri.',cardError:'Gagal membuat kartu. Coba lagi.',qrLong:'Resep terlalu panjang untuk QR. Kartu dibuat tanpa QR.',scanCard:'Pindai untuk mencoba resep',cardDose:'Kopi',cardGrind:'Gilingan',cardTemp:'Suhu air',cardRatio:'Rasio',cardTaste:'Karakter rasa',cardReady:'Periksa isi kartu sebelum membagikan.',
      insights:'Insight',period:'Periode statistik',weekRange:'7 hari',monthRange:'30 hari',consumed:'Kopi terpakai',activeDays:'Hari aktif',activity:'Aktivitas seduh',lastYear:'12 bulan terakhir',calendar:'Kalender seduh',calendarRange:'13 minggu terakhir, termasuk minggu ini',ratingTrend:'Tren nilai rasa',ratedCount:'seduhan dinilai',topMethods:'Resep terpopuler',topBeans:'Biji kopi terpopuler',rankHint:'Urutan berdasarkan jumlah seduhan. ♥ menunjukkan jumlah favorit.',tagHint:'Jumlah seduhan per karakter. Satu seduhan bisa punya beberapa karakter.',dialStats:'Hasil Dial-In',improved:'Naik',unchanged:'Tetap',declined:'Turun',unpaired:'Tanpa pasangan nilai',dialHintStats:'Persentase percobaan dengan nilai lebih tinggi dari seduhan awal. Hanya pasangan dengan dua nilai yang dihitung.',noPeriod:'Tidak ada seduhan pada periode ini. Coba periode lain.',noMetric:'Belum ada data.',noRatings:'Beri nilai seduhan untuk melihat tren.',noTrials:'Belum ada percobaan Dial-In pada periode ini.',low:'Sedikit',high:'Banyak',averageScore:'Nilai rata-rata',daily:'Per hari',monthly:'Per bulan',
      tasteQuestion:'Apa yang ingin kamu perbaiki?',tooSour:'Terlalu asam',tooBitter:'Terlalu pahit',tooWeak:'Terlalu encer',tooStrong:'Terlalu pekat',dryCup:'Sepat',flatCup:'Kurang manis',justRight:'Sudah pas',
      reverseClicks:'Di grinder saya, angka lebih besar berarti lebih halus.',applyDial:'Terapkan ke seduhan berikutnya',undoTrial:'Kembalikan',dialHint:'Coba satu perubahan dengan biji yang sama. Saran ini titik awal; catatan lama tetap utuh.',
      finer:'Giling sedikit lebih halus untuk membantu ekstraksi jika rasa asamnya tajam.',coarser:'Giling sedikit lebih kasar untuk mengurangi ekstraksi dan rasa pahit.',lessWater:'Kurangi air per gram kopi untuk memperkuat rasa.',moreWater:'Tambah air per gram kopi agar seduhan terasa lebih ringan.',warmer:'Coba air sedikit lebih panas jika rasa manis belum muncul. Suhu lebih tinggi bisa meningkatkan ekstraksi.',cooler:'Coba turunkan suhu air panas untuk mengurangi ekstraksi.',gentle:'Tuang lebih dekat ke permukaan kopi dan kurangi adukan agar partikel halus tidak terlalu banyak bergerak.',even:'Basahi semua bubuk secara merata saat tuangan pertama. Hindari bagian yang tetap kering.',repeatSame:'Pertahankan takaran dan teknik untuk menguji konsistensi.',technique:'Teknik',gentleCue:'Tuang dari dekat, kurangi adukan.',evenCue:'Basahi seluruh bubuk secara merata.',sameCup:'Pertahankan resep',compareTrial:'Bandingkan dengan awal',
      findBag:'Cari biji atau roaster',addBag:'+ Tambah',bagName:'Nama biji kopi',origin:'Asal',process:'Proses',variety:'Varietas',altitude:'Ketinggian',roasted:'Tanggal sangrai',initial:'Stok awal',saveBag:'Simpan biji kopi',stockHint:'Pilih biji saat mencatat seduhan. Stok berkurang sesuai dosis dan kembali jika catatan dihapus.',noBags:'Belum ada biji kopi. Tambahkan kemasan pertamamu.',remaining:'Sisa',daysOld:'hari sejak sangrai',useBag:'Pilih untuk seduh',manualBag:'Isi manual · tanpa stok',lowStock:'Stok tidak cukup. Pilih biji lain, isi manual, atau ubah dosis.',afterBrew:'Sisa setelah dicatat',removeBag:'Hapus kemasan dari koleksi? Catatan jurnal tetap tersimpan.',invalidBag:'Periksa nama, tanggal sangrai, dan stok awal. Stok awal tidak boleh kurang dari total pemakaian.',bestBrew:'Seduhan terbaik',unlink:'Lepas pilihan',stockUsed:'Terpakai',bagBackup:'Cadangan mencakup jurnal dan koleksi biji kopi. Impor melewati ID yang sudah ada.',
      recipes:'Resep',collection:'Koleksi',search:'Cari resep atau alat',create:'+ Buat',recent:'Seduhan terakhir',mine:'Resep saya',duplicate:'Duplikat',edit:'Edit',recipeTitle:'Nama resep',equipment:'Alat',addStep:'+ Tambah langkah',saveRecipe:'Simpan resep',prepare:'Hitung mundur 3–2–1',skip:'Mulai sekarang',stepHelp:'Mulai 0:00. Isi waktu dan gram tiap tuangan (0 untuk jeda). Jumlah air otomatis disesuaikan dengan dosis dan rasio. Langkah selesai ditambahkan otomatis.',instruction:'Instruksi',badRecipe:'Periksa nama, urutan waktu, suhu dan jumlah tuangan. Mulai 0:00, minimal satu tuangan.',emptyRecipes:'Belum ada resep. Buat resep atau tandai favorit di menu Resep.',noResults:'Resep tidak ditemukan.',removeRecipe:'Hapus resep dari koleksi? Riwayat jurnal tetap tersimpan.',exportRecipe:'Ekspor',importRecipe:'Impor resep (.json)',up:'Naik',down:'Turun',invalidRecipe:'File resep tidak valid.',saveCopy:'Simpan salinan',storeFail:'Gagal menyimpan koleksi. Periksa penyimpanan browser.',
      balance:'Rasa', strength:'Kekuatan', lightBody:'Ringan',regular:'Sedang',strong:'Kuat',ice:'Es',icedTotal:'AIR + ES',icePrep:'Masukkan es ke teko, pasang V60 berisi kopi, lalu nolkan timbangan sebelum mulai.',
      backup:'Cadangan jurnal', exportJournal:'Ekspor jurnal (.json)', importJournal:'Impor jurnal',
      backupHint:'File berisi catatan pribadi. Simpan di tempat aman. Impor hanya menambah seduhan baru tanpa menimpa catatan di perangkat ini.',
      imported:'Seduhan baru yang diimpor:', invalidBackup:'File tidak bisa dibaca atau format jurnal tidak valid. Tidak ada data yang diubah.',
      about:'Tentang Mr. Brew', credits:'Adaptasi metode Tetsu Kasuya (4:6 dan Hybrid), James Hoffmann (Ultimate dan Better 1 Cup), serta Lance Hedrick (1-2-1). Referensi V60 Klasik: Calculate.Coffee. Waktu dan rasio bisa disesuaikan dengan selera. Font DM Sans dan Manrope berlisensi SIL OFL.',
      overview:'Ikhtisar', backTimer:'Kembali ke timer', previous:'Sebelumnya', now:'Sekarang',
      today:'Hari ini', yesterday:'Kemarin', storageIssue:'Penyimpanan browser tidak tersedia.',
      brew:'Seduh', settings:'Pengaturan', appearance:'Tampilan', system:'Sistem', light:'Terang', dark:'Gelap', language:'Bahasa', unit:'Satuan suhu', soundLabel:'Suara', vibration:'Getaran', screen:'Layar tetap menyala', defaults:'Pengaturan awal', apply:'Gunakan sebagai bawaan', confirm:'Pilih resep ini', resetAsk:'Reset waktu seduh ke 0:00?', all:'Semua', avg:'Rata-rata', brews:'Seduhan', flavors:'Karakter rasa', sweet:'Manis', acidic:'Asam', bitter:'Pahit', fruity:'Buah', floral:'Bunga', nutty:'Kacang', clean:'Bersih', balanced:'Seimbang', total:'Total', muted:'Suara dan getaran nonaktif.', invalid:'Cek dosis, rasio, gilingan dan suhu. Suhu akhir harus di antara suhu ruang dan suhu air panas.',
      testCue:'Tes', noBuzz:'Browser ini tidak mendukung getar.', blockedBuzz:'Permintaan getar ditolak.', blockedSound:'Audio belum aktif. Ketuk Tes untuk mencoba lagi.', tested:'Jika senyap, cek volume media dan mode hening.',
      beans:'Biji kopi', roast:'Tingkat sangrai', rating:'Nilai rasa', history:'Riwayat', favorites:'♥ Favorit', noFavorites:'Belum ada seduhan favorit.', repeat:'Pakai resep', compare:'Bandingkan', pick:'Pilih satu seduhan lagi untuk dibandingkan.', clear:'Batal', removeAsk:'Hapus catatan seduhan ini?', replaceAsk:'Reset timer dan ganti pengaturan seduhan?', storageError:'Jurnal gagal disimpan. Periksa penyimpanan browser.', method:'Resep', date:'Tanggal',
      focus: 'Mode fokus', exitFocus: 'Keluar fokus', logCup: 'Catat seduhan',
      headline: 'Saatnya <em>menyeduh.</em>', journal: 'Jurnal', timeline: 'Urutan seduh', minus: 'Kurangi', plus: 'Tambah', paused: 'JEDA', done: 'SELESAI', brewing: 'MENYEDUH',
      edition: 'PANDUAN SEDUH · VOL. 01', eyebrow: 'PERLAHAN. SEDUH LEBIH BAIK.', heroTitle: 'Cangkir<br><em>berikutnya.</em>', heroCopy: 'Seduhan yang nikmat dimulai dari beberapa keputusan kecil. Atur resep, ikuti ritmenya, lalu sesuaikan dengan seleramu.', chooseRecipe: 'Pilih resep', twoMethods: 'DUA METODE', dialIn: 'Atur seduhan', yourVariables: 'SESUAI SELERAMU', coffeeDose: 'Dosis kopi', ratio: 'Rasio', grind: 'Ukuran gilingan', clicks: 'klik', waterTemp: 'Suhu air', advanced: 'Pengaturan air lanjutan', roomTemp: 'Air suhu ruang', finalTemp: 'Target suhu tuangan akhir', totalWater: 'TOTAL AIR', hotWater: 'Air panas', roomWater: 'Suhu ruang', shareRecipe: 'Bagikan resep', startBrew: 'Mulai menyeduh', brewAlong: 'Panduan seduh', ready: 'SIAP', targetTime: 'TARGET WAKTU', currentStep: 'LANGKAH SEKARANG', pressStart: 'Tekan mulai saat siap', start: 'Mulai', pause: 'Jeda', resume: 'Lanjut', reset: 'Reset', alerts: 'Bunyi & getar tiap langkah', brewJournal: 'Jurnal seduhan', storedLocally: 'TERSIMPAN DI PERANGKAT INI', tastingNote: 'Catatan rasa', notePlaceholder: 'Apa yang terasa di cangkir ini?', saveBrew: 'Simpan seduhan', privacyNote: 'Jurnal tersimpan di browser ini. Tautan berbagi hanya memuat pengaturan resep.', footer: 'Dibuat untuk ritual kecil menikmati kopi.', backTop: 'KE ATAS ↑', next: 'Berikutnya', in: 'dalam', switch: 'Switch', open: 'Buka', close: 'Tutup', step: 'Langkah', saved: 'Seduhan tersimpan.', deleted: 'Catatan dihapus.', copied: 'Tautan resep disalin.', copyFailed: 'Tidak bisa menyalin tautan.', emptyJournal: 'Belum ada catatan. Simpan hasil seduhan untuk mulai membuat jurnal.', noNote: 'Tanpa catatan rasa', delete: 'Hapus catatan', hot: 'panas', cool: 'sejuk', pourLabel: 'Tuang {pour} g · total {total} g', ratioInvalid: 'Rasio harus lebih besar dari 0.'
    },
    en: {
      includeNotes:'Include private tasting notes',saveCard:'Save PNG',sendCard:'Share',recipeQR:'Recipe QR code',customQR:'Recipe QR including name and all custom steps',cardFallback:'Save the PNG to share from your gallery.',cardError:'Could not create card. Try again.',qrLong:'Recipe too long for QR. Card created without QR.',scanCard:'Scan to try this recipe',cardDose:'Coffee',cardGrind:'Grind',cardTemp:'Water temp',cardRatio:'Ratio',cardTaste:'Flavor profile',cardReady:'Check the preview before sharing.',
      insights:'Insights',period:'Statistics period',weekRange:'7 days',monthRange:'30 days',consumed:'Coffee used',activeDays:'Active days',activity:'Brew activity',lastYear:'Last 12 months',calendar:'Brew calendar',calendarRange:'Last 13 weeks, including this week',ratingTrend:'Rating trend',ratedCount:'rated brews',topMethods:'Most brewed recipes',topBeans:'Most brewed beans',rankHint:'Ranked by brew count. ♥ shows how many were marked as favorites.',tagHint:'Brews per flavor. A brew can have multiple flavors.',dialStats:'Dial-In results',improved:'Higher',unchanged:'Same',declined:'Lower',unpaired:'Missing rating pair',dialHintStats:'Share of trials rated higher than their original brew. Only pairs with both ratings count.',noPeriod:'No brews in this period. Try another range.',noMetric:'No data yet.',noRatings:'Rate a brew to see the trend.',noTrials:'No Dial-In trials in this period.',low:'Less',high:'More',averageScore:'Average rating',daily:'Daily',monthly:'Monthly',
      tasteQuestion:'What would you like to improve?',tooSour:'Too sour',tooBitter:'Too bitter',tooWeak:'Too weak',tooStrong:'Too strong',dryCup:'Astringent',flatCup:'Not sweet enough',justRight:'Just right',
      reverseClicks:'On my grinder, higher numbers mean a finer grind.',applyDial:'Apply to next brew',undoTrial:'Restore',dialHint:'Try one change with the same beans. This is a starting point. The original entry stays intact.',
      finer:'Grind a little finer to increase extraction if the acidity tastes sharp.',coarser:'Grind a little coarser to reduce extraction and bitterness.',lessWater:'Use less water per gram of coffee for a stronger cup.',moreWater:'Use more water per gram of coffee for a lighter cup.',warmer:'If sweetness is hard to taste, try slightly hotter water to increase extraction.',cooler:'Try slightly cooler brewing water to reduce extraction.',gentle:'Pour closer to the bed and stir less to reduce disturbance of fine particles.',even:'Saturate the bed evenly on the first pour. Avoid dry pockets.',repeatSame:'Repeat the same settings and technique to check consistency.',technique:'Technique',gentleCue:'Pour close to the bed and stir less.',evenCue:'Wet all the grounds evenly.',sameCup:'Keep this recipe',compareTrial:'Compare with original',
      findBag:'Search beans or roaster',addBag:'+ Add',bagName:'Bean name',origin:'Origin',process:'Process',variety:'Variety',altitude:'Altitude',roasted:'Roast date',initial:'Initial stock',saveBag:'Save beans',stockHint:'Choose a bag when logging a brew. Saving deducts the dose; deleting the entry restores it.',noBags:'No beans yet. Add your first bag.',remaining:'Remaining',daysOld:'days since roast',useBag:'Use for brewing',manualBag:'Manual entry · no stock',lowStock:'Not enough beans. Choose another bag, enter manually or change the dose.',afterBrew:'Remaining after saving',removeBag:'Remove this bag from your collection? Journal entries will remain.',invalidBag:'Check name, roast date and initial stock. Initial stock cannot be less than the amount used.',bestBrew:'Best brew',unlink:'Clear selection',stockUsed:'Used',bagBackup:'Backups include journal entries and coffee bags. Import skips existing IDs.',
      recipes:'Recipes',collection:'Collection',search:'Search recipes or brewers',create:'+ New',recent:'Last brew',mine:'My recipes',duplicate:'Duplicate',edit:'Edit',recipeTitle:'Recipe name',equipment:'Brewer',addStep:'+ Add step',saveRecipe:'Save recipe',prepare:'3–2–1 countdown',skip:'Start now',stepHelp:'Start at 0:00. Enter times and grams per pour (0 for a wait). Pours scale to dose and ratio. The finish step is added automatically.',instruction:'Instruction',badRecipe:'Check the name, times, temperatures and pours. Start at 0:00 with at least one pour.',emptyRecipes:'Create a recipe or mark a favorite in Recipes.',noResults:'No recipes found.',removeRecipe:'Delete this recipe from your collection? Journal history will remain.',exportRecipe:'Export',importRecipe:'Import recipe (.json)',up:'Move up',down:'Move down',invalidRecipe:'Invalid recipe file.',saveCopy:'Save a copy',storeFail:'Could not save collection. Check browser storage.',
      balance:'Balance',strength:'Strength',lightBody:'Light',regular:'Medium',strong:'Strong',ice:'Ice',icedTotal:'WATER + ICE',icePrep:'Put ice in the server, add the V60 with grounds, then tare the scale before starting.',
      backup:'Journal backup', exportJournal:'Export journal (.json)', importJournal:'Import journal',
      backupHint:'This file contains private notes. Keep it safe. Import adds new brews without overwriting entries on this device.',
      imported:'New brews imported:', invalidBackup:'Unreadable file or invalid journal format. No data changed.',
      about:'About Mr. Brew', credits:'Adapted from Tetsu Kasuya (4:6 and Hybrid), James Hoffmann (Ultimate and Better 1 Cup) and Lance Hedrick (1-2-1). Classic V60 reference: Calculate.Coffee. Times and ratios are starting points. DM Sans and Manrope are licensed under the SIL OFL.',
      overview:'Overview', backTimer:'Back to timer', previous:'Previous', now:'Now',
      today:'Today', yesterday:'Yesterday', storageIssue:'Browser storage is unavailable.',
      brew:'Brew', settings:'Settings', appearance:'Appearance', system:'System', light:'Light', dark:'Dark', language:'Language', unit:'Temperature unit', soundLabel:'Sound', vibration:'Vibration', screen:'Keep screen awake', defaults:'Brew defaults', apply:'Set as defaults', confirm:'Use this recipe', resetAsk:'Reset brew time to 0:00?', all:'All', avg:'Average', brews:'Brews', flavors:'Flavor notes', sweet:'Sweet', acidic:'Acidic', bitter:'Bitter', fruity:'Fruity', floral:'Floral', nutty:'Nutty', clean:'Clean', balanced:'Balanced', total:'Total', muted:'Sound and vibration are off.', invalid:'Check dose, ratio, grind and temperature. Final temperature must be between room and hot water temperatures.',
      testCue:'Test', noBuzz:'This browser does not support vibration.', blockedBuzz:'Vibration request denied.', blockedSound:'Audio unavailable. Tap Test to retry.', tested:'If silent, check media volume and silent mode.',
      beans:'Coffee beans', roast:'Roast level', rating:'Rating', history:'History', favorites:'♥ Favorites', noFavorites:'No favorite brews yet.', repeat:'Use recipe', compare:'Compare', pick:'Choose another brew to compare.', clear:'Cancel', removeAsk:'Delete this brew entry?', replaceAsk:'Reset the timer and replace brew settings?', storageError:'Could not save journal. Check browser storage.', method:'Recipe', date:'Date',
      focus: 'Focus mode', exitFocus: 'Exit focus', logCup: 'Log brew',
      headline: 'Time to <em>brew.</em>', journal: 'Journal', timeline: 'Brew steps', minus: 'Decrease', plus: 'Increase', paused: 'PAUSED', done: 'DONE', brewing: 'BREWING',
      edition: 'BREW GUIDE · VOL. 01', eyebrow: 'SLOW DOWN. BREW BETTER.', heroTitle: 'Your next<br><em>good cup.</em>', heroCopy: 'A thoughtful brew starts with a few good decisions. Set your recipe, follow the rhythm, make it yours.', chooseRecipe: 'Choose your recipe', twoMethods: 'TWO METHODS', dialIn: 'Dial it in', yourVariables: 'YOUR VARIABLES', coffeeDose: 'Coffee dose', ratio: 'Ratio', grind: 'Grind size', clicks: 'clicks', waterTemp: 'Water temperature', advanced: 'Advanced water settings', roomTemp: 'Room-temperature water', finalTemp: 'Final pour target', totalWater: 'TOTAL WATER', hotWater: 'Hot water', roomWater: 'Room temp', shareRecipe: 'Share recipe', startBrew: 'Start brewing', brewAlong: 'Brew along', ready: 'READY', targetTime: 'TARGET TIME', currentStep: 'CURRENT STEP', pressStart: 'Press start when ready', start: 'Start', pause: 'Pause', resume: 'Resume', reset: 'Reset', alerts: 'Sound & vibration cues', brewJournal: 'Your brew journal', storedLocally: 'STORED ON THIS DEVICE', tastingNote: 'Tasting note', notePlaceholder: 'What stood out in this cup?', saveBrew: 'Save brew', privacyNote: 'Your journal stays in this browser. Shared links include recipe settings only.', footer: 'Made for the small ritual of a good cup.', backTop: 'BACK TO TOP ↑', next: 'Next', in: 'in', switch: 'Switch', open: 'Open', close: 'Close', step: 'Step', saved: 'Brew saved.', deleted: 'Note deleted.', copied: 'Recipe link copied.', copyFailed: 'Could not copy link.', emptyJournal: 'No notes yet. Save a brew to start your journal.', noNote: 'No tasting note', delete: 'Delete note', hot: 'hot', cool: 'cool', pourLabel: 'Pour {pour} g · {total} g total', ratioInvalid: 'Ratio must be greater than 0.'
    }
  };

  const $ = id => document.getElementById(id);
  const el = {
    recipeOptions: $('recipeOptions'), dose: $('dose'), ratio: $('ratio'), grind: $('grind'), hotTemp: $('hotTemp'), roomTemp: $('roomTemp'), coolTemp: $('coolTemp'),
    totalWater: $('totalWater'), hotWater: $('hotWater'), roomWater: $('roomWater'), time: $('time'), badge: $('badge'), nowText: $('nowText'), nextText: $('nextText'), targetTime: $('targetTime'), bar: $('bar'), goBtn: $('goBtn'), resetBtn: $('resetBtn'), startBrew: $('startBrew'), shareBtn: $('shareBtn'), sound: $('sound'), stepList: $('stepList'), languageBtn: $('languageBtn'), noteForm: $('noteForm'), noteInput: $('noteInput'), journalList: $('journalList'), toast: $('toast'), brewPanel: $('brewPanel')
  };
  function readPreference(key) {
    try { return localStorage.getItem(key); } catch { return null; }
  }
  function writePreference(key,value) {
    try { localStorage.setItem(key,value); } catch { showToast(t('storageIssue')); }
  }
  let language = readPreference('ritual-language') === 'en' ? 'en' : 'id';
  const preferences = ['theme','unit','sound','vibration','screen','defaultDose','defaultGrind','prepare'];
  const tags = ['sweet','acidic','bitter','fruity','floral','nutty','clean','balanced'];
  const chosenTags = new Set();
  const temperatures = ['hotTemp','roomTemp','coolTemp'];
  const fields = ['dose','ratio','grind',...temperatures];
  let page, custom;
  function storePrefs() {
    const prefs = {};
    for(const key of preferences) prefs[key] = $(key).type === 'checkbox' ? $(key).checked : $(key).value;
    writePreference('ritual-prefs',JSON.stringify(prefs));
  }
  const fahrenheit = () => $('unit').value === '°F';
  const displayTemp = c => fahrenheit() ? Math.round(c * 18 + 320)/10 : Number(c);
  const readTemp = key => fahrenheit() ? Math.round(($(key).value-32)*100/1.8)/100 : Number($(key).value);
  function setTemps(values) {
    temperatures.forEach((key,i) => {
      const input = $(key);
      input.min = displayTemp(i === 0 ? 60 : 0);
      input.max = displayTemp(i === 1 ? 50 : 100);
      input.step = 'any'; input.inputMode = 'decimal';
      input.value = displayTemp(values[i]);
      input.closest('.field').querySelector('b').textContent = $('unit').value;
    });
  }
  const isV60 = () => currentRecipe().brewer === 'V60';
  const isImmersion = () => !!currentRecipe().finishFrom;
  const singleTemp = () => isV60() || isImmersion();
  const durationText = r => r.finishFrom ? `${fmt(r.finishFrom)}–${fmt(r.endTime)}` : fmt(r.endTime);
  const activeFields = () => singleTemp() ? ['dose','ratio','grind','hotTemp',...(selected==='kasuya'?['balance','strength']:[])] : fields;
  function setProfile(source) {
    for (const [key,fallback] of [['balance','balanced'],['strength','strong']]) {
      $(key).value = source[key];
      if (!$(key).value) $(key).value = fallback;
    }
    RECIPES.kasuya.steps = fourSix($('balance').value,$('strength').value);
  }
  function snapshot() {
    const data = Object.fromEntries(activeFields().map(key => [key,temperatures.includes(key) ? readTemp(key) : $(key).value]));
    if (selected==='custom') data.definition = custom;
    return data;
  }
  function valid() {
    return activeFields().every(key => $(key).value !== '' && $(key).validity.valid) &&
      (singleTemp() || (readTemp('roomTemp') <= readTemp('coolTemp') && readTemp('coolTemp') <= readTemp('hotTemp')));
  }
  function navigate() {
    const insights=location.hash==='#insights';
    page = insights?'notes':['notes','settings','recipes','collection','coffee'].includes(location.hash.slice(1)) ? location.hash.slice(1) : 'brew';
    $('insightPanel').hidden=!insights;$('journalHistory').hidden=insights;
    for (const tab of $('journalTabs').children) tab.setAttribute('aria-current',tab.hash===location.hash?'page':'false');
    if (page!=='notes') filterBag='';
    if (page==='notes') renderJournal();
    if (page==='coffee') renderBags();
    $('collectionTabs').hidden=page!=='collection';
    const library = ['recipes','collection'].includes(page);
    document.querySelectorAll('.page').forEach(section => section.hidden = section.id !== (library?'library':page));
    if (library) { $('searchRecipe').value=''; renderLibrary(); }
    $('settingsLink').setAttribute('aria-current',page==='settings'?'page':'false');
    document.querySelectorAll('.tabs a').forEach(link => link.setAttribute('aria-current',link.hash === '#'+(page==='coffee'?'collection':page) ? 'page' : 'false'));
    el.shareBtn.hidden = page !== 'brew';
    window.scrollTo(0,0); render();
  }
  window.addEventListener('hashchange',navigate);
  document.querySelectorAll('[data-close]').forEach(btn => btn.onclick = () => btn.closest('dialog').close());
  let selected = 'hybrid';
  let running = false, base = 0, startAt = 0, interval = null, lastIdx = -1, audioCtx = null, wakeLock = null, toastTimer = null;
  const t = key => COPY[language][key] || COPY.en[key] || key;
  const localized = value => typeof value === 'string' ? value : (value[language] || value.en);
  const boundedNumber = (value, min, max, fallback) => Math.min(max, Math.max(min, Number.isFinite(parseFloat(value)) ? parseFloat(value) : fallback));
  const currentRecipe = () => selected==='custom' ? customPlan : RECIPES[selected];
  const isIced = () => selected==='iced' || (selected==='custom' && custom.brewer==='iced');
  const dose = () => boundedNumber(el.dose.value, 5, 40, 10);
  const ratio = () => boundedNumber(el.ratio.value, 8, 25, 15);

  function translatePage() {
    document.documentElement.lang = language;
    document.querySelectorAll('[data-i18n]').forEach(node => {
      const key = node.dataset.i18n;
      if (COPY[language][key]) node.innerHTML = COPY[language][key];
    });
    document.querySelectorAll('[data-i18n-placeholder]').forEach(node => { node.placeholder = t(node.dataset.i18nPlaceholder); });
    el.languageBtn.value = language;
    document.querySelectorAll('[data-label]').forEach(btn => btn.setAttribute('aria-label',t(btn.dataset.label)));
    document.querySelectorAll('.adjust').forEach(button => {
      const label = button.closest('.field').querySelector('label');
      button.setAttribute('aria-label', `${t(button.dataset.action)} ${label.textContent}`);
    });
    renderRecipes(); renderJournal(); renderBags(); updateInfo(); showCueStatus();renderTrial();
  }

  function renderRecipes() {
    $('brewer').textContent = isV60() ? 'HARIO V60' : 'HARIO SWITCH';
    $('byline').textContent = isImmersion() ? (language==='id'?'1 tuangan':'1 pour') : selected==='custom' ? t('mine') : currentRecipe().author || (isV60() ? (language === 'id' ? '3 tuangan' : '3 pours') : 'Tetsu Kasuya');
    el.ratio.step=isImmersion()||selected==='custom'?'0.1':'0.5';
    $('picker').querySelector('img').src = isV60() ? 'v60.svg' : 'switch.svg';
    const iced = isIced();
    $('profile').hidden = selected !== 'kasuya';
    $('advanced').hidden = singleTemp();
    $('icePrep').hidden = !iced;
    el.roomWater.parentElement.hidden = singleTemp() && !iced;
    el.totalWater.previousElementSibling.textContent = selected==='americano' ? (language==='id'?'Air seduh':'Brew water') : t(iced?'icedTotal':'totalWater');
    el.roomWater.previousElementSibling.textContent = t(iced?'ice':'roomWater');
    el.hotWater.previousElementSibling.textContent = t(singleTemp() && !iced ? 'waterTemp' : 'hotWater');
    $('recipeName').textContent = localized(currentRecipe().name);
    $('duration').textContent = durationText(currentRecipe());
    $('saveCopy').hidden=selected!=='custom' || collection.items.some(isCurrentCopy);
    if (selected==='custom') setCustom(custom);
    if (['recipes','collection'].includes(page)) renderLibrary();
  }

  $('picker').onclick = () => { location.hash='recipes'; };
  function applyRecipeDefaults() {
    const r=currentRecipe();
    if(r.dose) el.dose.value=r.dose;
    if(r.grind) el.grind.value=r.grind;
    el.ratio.value=r.totalRatio;
  }
  function chooseRecipe(key, definition) {
    if ((running || base>0) && !confirm(t('replaceAsk'))) return;
    clearTrial();
    resetTimer();
    if (key !== selected || definition) {
      selected = key;
      if (definition) { setCustom(definition); el.dose.value=definition.dose; }
      applyRecipeDefaults();
      el.hotTemp.value = displayTemp(currentRecipe().hotTemp ?? 90);
      if (!singleTemp()) el.coolTemp.value = displayTemp(currentRecipe().coolTemp);
      resetTimer(); renderRecipes(); updateInfo(); saveSettings();
    }
    location.hash='brew';
  }

  function calcWater() {
    const r = currentRecipe(), grams = dose(), totalRatio = ratio(), total = totalRatio * grams;
    if (isIced()) {
      const ice = Math.round(total*0.4);
      return {total,ice,hot:Math.round(total)-ice,room:0};
    }
    if (singleTemp()) return {total,hot:total,room:0};
    const recipeScale = totalRatio / r.totalRatio;
    const before = Math.min(r.hotRatio * recipeScale, totalRatio) * grams;
    const finalPour = Math.max(0, total - before);
    const [hotT,roomT,coolT] = temperatures.map(readTemp);
    const hotFraction = hotT > roomT ? Math.min(1, Math.max(0, (coolT - roomT) / (hotT - roomT))) : 1;
    return { total, hot: before + finalPour * hotFraction, room: finalPour * (1 - hotFraction) };
  }

  function saveSettings() {
    if (valid()) writePreference('ritual-settings', JSON.stringify({ selected, ...snapshot() }));
  }
  function loadSettings() {
    try {
      const saved = JSON.parse(readPreference('ritual-settings') || 'null');
      if (saved) {
        setProfile(saved);
        if (saved.selected==='custom' && validDefinition(saved.definition)) {setCustom(saved.definition);selected='custom';}
        else if (Object.hasOwn(RECIPES,saved.selected)) selected = saved.selected;
        ['dose', 'ratio', 'grind', 'hotTemp', 'roomTemp', 'coolTemp'].forEach(key => { if (saved[key] !== undefined) $(key).value = saved[key]; });
      }
      const params = recipeParams();
      if (params.get('recipe')==='custom') {
        const def=JSON.parse(params.get('definition'));
        if (!validDefinition(def)) throw Error();
        setCustom(def); selected='custom';
      }
      if (Object.hasOwn(RECIPES,params.get('recipe'))) {
        selected = params.get('recipe'); el.hotTemp.value = currentRecipe().hotTemp ?? 90;
        applyRecipeDefaults();
        if (selected==='kasuya') setProfile(Object.fromEntries(params));
        if (!singleTemp()) el.coolTemp.value = currentRecipe().coolTemp;
      }
      activeFields().forEach(key => { if (fields.includes(key) && params.has(key)) $(key).value = params.get(key); });
    } catch (_) { showToast(t('invalidRecipe')); }
  }

  function updateInfo() {
    const water = calcWater(), r = currentRecipe();
    $('journalRecipe').textContent = `${localized(r.name)} · ${dose()} g · 1:${ratio()}`;
    el.totalWater.innerHTML = Math.round(water.total) + ' <small>g</small>';
    el.hotWater.textContent = singleTemp() ? el.hotTemp.value + $('unit').value : (Math.round(water.total)-Math.round(water.room)) + ' ml';
    const showYield = r.yieldMl && dose()===r.dose && ratio()===r.totalRatio;
    $('yieldHint').hidden=!valid() || (!showYield && selected!=='americano');
    $('yieldHint').textContent=selected==='americano'
      ? (language==='id'?'Siapkan 30–50 g air panas terpisah untuk ditambahkan ke cangkir setelah tiris.':'Reserve an extra 30–50 g hot water to add to the cup after draining.')
      : (language==='id'?'Estimasi hasil: ':'Estimated yield: ')+r.yieldMl+' ml';
    el.roomWater.textContent = Math.round(water.room) + ' ml';
    if (isIced()) {
      el.hotWater.textContent = water.hot + ' g';
      el.roomWater.textContent = water.ice + ' g';
    }
    el.targetTime.textContent = fmt(r.endTime);
    if (!valid()) el.totalWater.textContent = el.hotWater.textContent = el.roomWater.textContent = '—';
    renderSteps(); render();
  }

  // Round scale targets first so all individual pours add up to the displayed total.
  function amounts(index) {
    const r = currentRecipe(), step = r.steps[index];
    if (!step.pourRatio) return '';
    const before = r.steps.slice(0, index).reduce((sum, s) => sum + (s.pourRatio || 0), 0);
    const weights = r.steps.reduce((sum,s)=>sum+(s.pourRatio||0),0);
    const water = calcWater();
    const target = weight => Math.round((weight/weights)*(isIced()?water.hot:water.total));
    const total = target(before + step.pourRatio);
    return {pour:total - target(before), total};
  }

  function renderSteps() {
    const r = currentRecipe(), water = calcWater(), room = Math.round(water.room);
    el.stepList.innerHTML = '';
    r.steps.forEach((step, index) => {
      const li = document.createElement('li'); li.dataset.index = index;
      const switchText = step.sw ? ' · ' + t('switch') + ' ' + (step.sw === 'Buka' ? t('open') : t('close')) : '';
      const detail = localized(step.note) + (step.temp === 'hot' ? ' · ' + el.hotTemp.value + $('unit').value : step.temp === 'cool' ? ' · ~' + el.coolTemp.value + $('unit').value : '') + switchText;
      const text = localized(step.text).replace('{room}', room);
      const amountsNow = amounts(index);
      const amount = amountsNow && t('pourLabel').replace('{pour}',amountsNow.pour).replace('{total}',amountsNow.total);
      const time=node('span',step.label), copy=node('span',text);
      time.className='step-time'; copy.className='step-copy';
      if (amount) { const grams=node('small',amount); grams.className='pour-amount'; copy.append(grams); }
      copy.append(node('small',detail)); li.append(time,copy);
      el.stepList.appendChild(li);
    });
  }

  function elapsed() { return running ? base + (performance.now() - startAt) / 1000 : base; }
  let cueRun = 0;
  const beeps = new Set();
  function stopBeeps() {
    for (const osc of beeps) osc.stop();
    beeps.clear();
  }
  function showCueStatus(messages = []) {
    if (typeof navigator.vibrate !== 'function') messages.push('noBuzz');
    if (!el.sound.checked && !$('vibration').checked) messages.push('muted');
    $('cueStatus').textContent = messages.map(t).join(' ');
  }
  function alertStep(test = false) {
    if (!el.sound.checked && !$('vibration').checked) return;
    const run = ++cueRun, warnings = [];
    // Keep both API calls in the tap handler. A failed vibration must not mute audio.
    try {
      if ($('vibration').checked && typeof navigator.vibrate === 'function' && !navigator.vibrate([220, 90, 220])) warnings.push('blockedBuzz');
    } catch { warnings.push('blockedBuzz'); }
    const report = key => {
      if (run === cueRun) showCueStatus(key ? [...warnings, key] : [...warnings]);
    };
    if (!el.sound.checked) return report();
    try {
      if (!audioCtx || audioCtx.state === 'closed') {
        const Context = window.AudioContext || window.webkitAudioContext;
        audioCtx = new Context();
      }
      const ctx = audioCtx;
      const play = () => {
        if (run !== cueRun || !el.sound.checked) return;
        if (ctx.state !== 'running') return report('blockedSound');
        stopBeeps();
        const now = ctx.currentTime;
        for (const delay of [0, 0.18, 0.36]) {
          const start = now + delay;
          const osc = ctx.createOscillator(), gain = ctx.createGain();
          osc.frequency.value = 1760;
          gain.gain.setValueAtTime(0, start);
          gain.gain.linearRampToValueAtTime(0.18, start + 0.004);
          gain.gain.setValueAtTime(0.18, start + 0.085);
          gain.gain.linearRampToValueAtTime(0, start + 0.1);
          osc.connect(gain); gain.connect(ctx.destination);
          beeps.add(osc);
          osc.onended = () => { beeps.delete(osc); osc.disconnect(); gain.disconnect(); };
          osc.start(start); osc.stop(start + 0.1);
        }
        report(test ? 'tested' : '');
      };
      if (ctx.state === 'running') play();
      else {
        const timeout = setTimeout(() => report('blockedSound'), 1500);
        ctx.resume().then(play).catch(() => report('blockedSound')).finally(() => clearTimeout(timeout));
      }
    } catch { report('blockedSound'); }
  }
  $('testCue').onclick = () => alertStep(true);
  $('mute').onclick = () => { el.sound.checked = !el.sound.checked; el.sound.dispatchEvent(new Event('change')); };
  el.sound.onchange = () => {
    $('mute').setAttribute('aria-pressed',el.sound.checked);
    if (el.sound.checked) alertStep(true);
    else { cueRun++; stopBeeps(); showCueStatus(); }
  };
  const focusMode = $('focusMode');
  document.body.append(focusMode);
  const overview = $('overview');
  let overviewIndex = null;
  $('overviewBtn').onclick = () => {
    overviewIndex = null;
    overview.showModal();
    render();
  };
  $('overviewToggle').onclick = () => {
    if (base >= currentRecipe().endTime) overview.close();
    el.goBtn.click();
  };
  function updateOverview(idx, next, finished, elapsedTime) {
    if (!overview.open) return;
    const recipe = currentRecipe();
    $('overviewProgress').max = recipe.endTime;
    $('overviewProgress').value = elapsedTime;
    $('overviewTime').textContent = `${el.time.textContent} / ${el.targetTime.textContent}`;
    $('overviewNext').textContent = finished ? t('done') : !running ? t('paused') : `${t('next')} · ${$('countdown').textContent}`;
    $('overviewNext').classList.toggle('soon',running && !!next && next.t-elapsedTime <= 5);
    $('overviewToggle').textContent = el.goBtn.textContent;
    if (overviewIndex === idx) return;
    overviewIndex = idx;
    $('overviewRecipe').textContent = localized(recipe.name);
    $('overviewCount').textContent = `${t('step')} ${Math.max(1,idx+1)}/${recipe.steps.length}`;
    const list = $('overviewList');
    list.replaceChildren(...Array.from(el.stepList.children, (step, i) => {
      const row = step.cloneNode(true);
      if (i === idx) row.setAttribute('aria-current','step');
      const label = i === idx ? (finished ? 'done' : 'now') : i === idx-1 ? 'previous' : i === idx+1 && next ? 'next' : null;
      if (label) row.querySelector('.step-copy').prepend(node('b',t(label)));
      return row;
    }));
    const current = list.children[idx];
    if (current) {
      const panel = $('overviewScroll');
      const room = Math.max(0,panel.clientHeight-current.offsetHeight);
      panel.scrollTop = current.offsetTop - Math.min(room/2,Math.max(0,room-(current.nextElementSibling?.offsetHeight || 0)));
    }
  }
  function openFocus() {
    if (focusMode.open) return;
    $('focusRecipe').textContent = localized(currentRecipe().name);
    focusMode.showModal();
    el.goBtn.focus({preventScroll:true});
  }
  function closeFocus() {
    if (!focusMode.open) return;
    focusMode.close();
  }
  focusMode.oncancel = event => { event.preventDefault(); closeFocus(); };
  $('exitFocus').onclick = closeFocus;
  $('live').onclick = openFocus;

  function render() {
    const {steps, endTime} = currentRecipe();
    const e = Math.min(elapsed(), endTime), finished = e >= endTime;
    el.time.textContent = fmt(e);
    el.bar.style.setProperty('--progress', `${360*e/endTime}deg`);
    const started = running || base > 0;
    let idx = -1;
    if (started) for (let i = 0; i < steps.length; i++) if (e >= steps[i].t) idx = i;
    Array.from(el.stepList.children).forEach((node, i) => { node.classList.toggle('active', i === idx); node.classList.toggle('past', idx >= 0 && i < idx); });
    if (idx > lastIdx) { if (idx > 0 && running) alertStep(); lastIdx = idx; }
    if (finished && running) {
      base = endTime; running = false; clearInterval(interval); unlockScreen();
    }
    $('live').hidden = !started || page === 'brew';
    $('live').textContent = '◷ ' + fmt(e);
    $('stop').hidden = !started;
    $('variables').disabled = $('picker').disabled = started;
    $('apply').disabled = started;
    el.startBrew.querySelector('span').textContent = t(finished ? 'logCup' : started ? 'focus' : 'startBrew');
    el.badge.classList.toggle('running', running);
    const state = t(finished ? 'done' : running ? 'brewing' : started ? 'paused' : 'ready');
    el.goBtn.textContent = t(finished || e>=currentRecipe().finishFrom ? 'logCup' : running ? 'pause' : started ? 'resume' : 'start');
    const step = steps[Math.max(0, idx)];
    const status = focusMode.querySelector('.micro-label');
    status.textContent = finished ? t('done') : isV60() ? localized(step.note) : `Switch: ${t(step.sw === 'Buka' ? 'open' : 'close')}`;
    status.classList.toggle('closed',step.sw === 'Tutup');
    el.badge.querySelector('span').textContent = `${state} · ${Math.max(1,idx+1)}/${steps.length}`;
    const describe = s => localized(s.text).replace('{room}', Math.round(calcWater().room));
    const instruction = started ? describe(step) : t('pressStart');
    if (el.nowText.textContent !== instruction) {
      el.nowText.textContent = instruction;
      if (running && !matchMedia('(prefers-reduced-motion:reduce)').matches) {
        el.nowText.parentElement.animate([{opacity:0.5,transform:'translateY(5px)'},{opacity:1,transform:'none'}],{duration:200});
      }
    }
    const amount = started && amounts(idx);
    $('pourNow').textContent = amount ? `+${amount.pour} g` : '';
    $('scaleTotal').textContent = amount ? `${t('total')} ${amount.total} g` : '';
    const next = started && steps[idx + 1];
    $('countdown').textContent = next ? fmt(Math.ceil(next.t - e)) : '';
    el.nextText.textContent = next ? describe(next) : '';
    $('countdown').parentElement.hidden = !next;
    $('countdown').classList.toggle('urgent',!!next && next.t-e <= 5);
    updateOverview(idx,next,finished,e);
  }

  function lockScreen() {
    if (!$('screen').checked) return;
    navigator.wakeLock?.request('screen').then(lock => {
      if (!running || wakeLock || !$('screen').checked) return lock.release();
      wakeLock = lock;
      lock.addEventListener('release', () => { if (wakeLock === lock) wakeLock = null; });
    }).catch(() => {});
  }
  function unlockScreen() { if (wakeLock) { wakeLock.release().catch(() => {}); wakeLock = null; } }
  function startTimer() {
    alertStep();
    startAt = performance.now(); running = true; interval = setInterval(render, 200); lockScreen(); render();
    el.goBtn.textContent = t('pause');
  }
  function pauseTimer() { base = elapsed(); running = false; clearInterval(interval); unlockScreen(); el.goBtn.textContent = t('resume'); render(); }
  function resetTimer() { running = false; base = 0; lastIdx = -1; clearInterval(interval); unlockScreen(); el.goBtn.textContent = t('start'); render(); }
  function showToast(message) { el.toast.textContent = message; el.toast.classList.add('show'); clearTimeout(toastTimer); toastTimer = setTimeout(() => el.toast.classList.remove('show'), 2200); }

  async function shareRecipe() {
    if (!valid()) return showToast(t('invalid'));
    const url = new URL(location.href);
    url.search = url.hash = '';
    url.searchParams.set('recipe', selected);
    for (const [key,value] of Object.entries(snapshot())) url.searchParams.set(key,key==='definition'?JSON.stringify(value):value);
    if (selected==='custom') { url.hash='plan='+url.search.slice(1); url.search=''; }
    try { await navigator.clipboard.writeText(url.toString()); showToast(t('copied')); }
    catch (_) { window.prompt(t('copyFailed'), url.toString()); }
  }

  function readJournal() { try { const value = JSON.parse(localStorage.getItem('ritual-journal') || '[]'); return Array.isArray(value) ? value : []; } catch (_) { return []; } }
  function saveJournal(items) {
    try { localStorage.setItem('ritual-journal', JSON.stringify(items)); return true; }
    catch (_) { showToast(t('storageError')); return false; }
  }
  $('aboutBtn').onclick = () => $('about').showModal();
  $('exportJournal').onclick = () => {
    const entries = readJournal();
    const bags=readBags();
    if (!entries.length && !bags.length) { $('backupStatus').textContent = t('emptyJournal'); return; }
    const file = new Blob([JSON.stringify({format:'brew-journal',version:1,entries,bags},null,2)], {type:'application/json'});
    const link = document.createElement('a');
    link.href = URL.createObjectURL(file);
    link.download = `brew-journal-${new Date().toISOString().slice(0,10)}.json`;
    link.click();
    setTimeout(() => URL.revokeObjectURL(link.href), 60000);
    $('backupStatus').textContent = `${entries.length} ${t('brews')} · ${bags.length} ${t('beans')} · ${link.download}`;
  };
  function validEntry(item) {
    const text = (value,max) => typeof value === 'string' && value.length <= max;
    const number = (value,min,max) => (typeof value === 'number' || (text(value,16) && value.trim())) && Number(value)>=min && Number(value)<=max;
    return item && text(item.id,100) && item.id && text(item.recipe,40) && knownRecipe(item) &&
      (item.recipe !== 'kasuya' || (['balanced','sweet','acidic'].includes(item.balance) && ['lightBody','regular','strong'].includes(item.strength))) &&
      text(item.createdAt,40) && Number.isFinite(Date.parse(item.createdAt)) &&
      number(item.dose,5,40) && number(item.ratio,8,25) && number(item.grind,1,60) && number(item.hotTemp,60,100) &&
      (item.roomTemp == null || number(item.roomTemp,0,50)) && (item.coolTemp == null || number(item.coolTemp,0,100)) &&
      (item.rating == null || (Number.isInteger(item.rating) && item.rating>=0 && item.rating<=5)) &&
      (item.favorite == null || typeof item.favorite === 'boolean') &&
      (item.tags == null || (Array.isArray(item.tags) && item.tags.length<=tags.length && item.tags.every(tag=>tags.includes(tag)))) &&
      (item.dialFrom==null || (text(item.dialFrom,100) && dialReasons.includes(item.dialReason))) &&
      (item.bagId==null || text(item.bagId,64)) && text(item.beans ?? '',80) && text(item.roast ?? '',40) && text(item.note ?? '',240);
  }
  $('importJournal').onclick = () => $('backupFile').click();
  $('backupFile').onchange = async event => {
    const file = event.target.files[0];
    if (!file) return;
    event.target.value = '';
    const status = $('backupStatus');
    try {
      if (file.size > 10*1024*1024) throw Error();
      const backup = JSON.parse(await file.text());
      if (backup.format !== 'brew-journal' || backup.version !== 1 || !Array.isArray(backup.entries) || !backup.entries.every(validEntry)) throw Error();
      const incoming=backup.bags??[];
      if (!Array.isArray(incoming)||!incoming.every(validBag)) throw Error();
      const original=readBags(),bags=[...original],bagIds=new Set(bags.map(b=>b.id));
      for (const bag of incoming) if (!bagIds.has(bag.id)) {bags.push(bag);bagIds.add(bag.id);}
      const entries = JSON.parse(localStorage.getItem('ritual-journal') || '[]');
      const ids = new Set(entries.map(entry => entry.id));
      const before = entries.length;
      for (const entry of backup.entries) {
        if (ids.has(entry.id)) continue;
        ids.add(entry.id); entries.push(entry);
      }
      entries.sort((a,b)=>Date.parse(a.createdAt)-Date.parse(b.createdAt));
      if (bags.some(b=>remaining(b,entries)<0)) {status.textContent=t('lowStock');return;}
      if (bags.length!==original.length && !writeBags(bags)) {status.textContent=t('storeFail');return;}
      if (!saveJournal(entries)) { if (bags.length!==original.length) writeBags(original);status.textContent=t('storageError'); return; }
      status.textContent = `${t('imported')} ${entries.length-before} · ${t('beans')}: +${bags.length-original.length}`;
      renderJournal();renderBags();
    } catch { status.textContent=t('invalidBackup'); }
  };
  let rating = 0, onlyFavorites = false;
  const comparing = new Set();
  function node(tag, text) {
    const element = document.createElement(tag);
    element.textContent = text;
    return element;
  }
  function action(label, handler, pressed) {
    const button = node('button', label);
    button.type = 'button'; button.onclick = handler;
    if (pressed !== undefined) button.setAttribute('aria-pressed', pressed);
    return button;
  }
  function updateStars() {
    Array.from($('stars').children).forEach((star, i) => {
      star.textContent = i < rating ? '★' : '☆';
      star.setAttribute('aria-label', `${t('rating')} ${i+1}/5`);
      star.setAttribute('aria-pressed', rating === i+1);
    });
  }
  for (let i=1; i<=5; i++) $('stars').append(action('☆', () => {
    rating = rating === i ? 0 : i; updateStars();
  }));
  $('favorites').onclick = () => {
    onlyFavorites = !onlyFavorites;
    $('favorites').setAttribute('aria-pressed', onlyFavorites);
    renderJournal();
  };
  const tasteKeys=['tooSour','tooBitter','tooWeak','tooStrong','dryCup','flatCup','justRight'];
  const dialReasons=['finer','coarser','lessWater','moreWater','warmer','cooler','gentle','even','repeatSame'];
  let trial=null;
  function recommend(item,taste) {
    const tryChange=(field,delta,min,max,reason)=>{
      const before=Number(item[field]);
      const after=Math.min(max,Math.max(min,before+delta));
      if (!Number.isFinite(before) || before<min || before>max || after===before) return null;
      return {field,before,after,reason};
    };
    const grind=(finer)=>tryChange('grind',(finer?-1:1)*($('reverseClicks').checked?-1:1),1,60,finer?'finer':'coarser');
    const temperature=hotter=>tryChange('hotTemp',hotter?2:-2,Math.max(60,Number(item.coolTemp||0)),100,hotter?'warmer':'cooler');
    switch(taste) {
      case 'tooSour': return grind(true)||temperature(true)||{reason:'even'};
      case 'tooBitter': return grind(false)||temperature(false)||{reason:'gentle'};
      case 'tooWeak': return tryChange('ratio',-0.5,8,25,'lessWater')||grind(true)||{reason:'even'};
      case 'tooStrong': return tryChange('ratio',0.5,8,25,'moreWater')||grind(false)||{reason:'gentle'};
      case 'flatCup': return temperature(true)||grind(true)||{reason:'even'};
      case 'dryCup': return {reason:'gentle'};
      case 'justRight': return {reason:'repeatSame'};
    }
  }
  function dialSummary(change) {
    const {field,before,after,reason}=change;
    if (!field) return reason==='repeatSame'?t('sameCup'):t(reason+'Cue');
    const format=n=>field==='ratio'?`1:${n}`:field==='hotTemp'?`${displayTemp(n)} ${$('unit').value}`:`${n} ${t('clicks')}`;
    return `${t(field==='hotTemp'?'waterTemp':field)}: ${format(before)} → ${format(after)}`;
  }
  function openDial(item) {
    const info=brewDetails(item),button=$('applyDial');
    $('dialSource').textContent=[info.beans,info.method].filter(Boolean).join(' · ');
    $('dialParams').textContent=[info.coffeeDose,info.ratio,info.grind,info.waterTemp].join(' · ');
    button.disabled=true;$('dialAdvice').hidden=$('grinderDirection').hidden=true;
    $('reverseClicks').checked=readPreference('brew-reverse-clicks')==='true';
    function choose(taste) {
      const change=recommend(item,taste);
      Array.from($('tasteOptions').children).forEach((btn,i)=>btn.setAttribute('aria-pressed',tasteKeys[i]===taste));
      $('grinderDirection').hidden=change.field!=='grind' && !['tooSour','tooBitter'].includes(taste) &&
        !(taste==='flatCup'&&+item.hotTemp===100) && !(taste==='tooWeak'&&+item.ratio===8) && !(taste==='tooStrong'&&+item.ratio===25);
      $('dialChange').textContent=dialSummary(change);
      $('dialReason').textContent=t(change.reason);
      $('dialAdvice').hidden=false;button.disabled=false;
      $('reverseClicks').onchange=()=>{writePreference('brew-reverse-clicks',String($('reverseClicks').checked));choose(taste);};
      button.onclick=()=>{
        const next=change.field?{...item,[change.field]:change.after}:item;
        if (!reuse(next)) return;
        trial={item,change};renderTrial();$('dialIn').close();
      };
    }
    $('tasteOptions').replaceChildren(...tasteKeys.map(key=>action(t(key),()=>choose(key),false)));
    $('dialIn').showModal();$('dialIn').scrollTop=0;
  }
  function renderTrial() {
    $('trial').hidden=!trial;
    $('techniqueCue').hidden=!trial || !!trial.change.field || trial.change.reason==='repeatSame';
    if (!trial) return;
    $('trialText').textContent=`Dial-In · ${dialSummary(trial.change)}`;
    $('techniqueCue').textContent=dialSummary(trial.change);
  }
  function clearTrial() { trial=null;renderTrial(); }
  $('undoTrial').onclick=()=>{ if (trial) reuse(trial.item); };
  $('variables').addEventListener('input',clearTrial);
  $('apply').addEventListener('click',clearTrial);
  function reuse(item) {
    if ((running || (base && base < currentRecipe().endTime)) && !confirm(t('replaceAsk'))) return false;
    clearTrial();
    resetTimer(); selected = item.recipe;
    if (selected==='custom') setCustom(item.definition);
    if (selected==='kasuya') setProfile(item);
    const defaults = {dose:10, ratio:15, grind:28, hotTemp:currentRecipe().hotTemp ?? 90, roomTemp:28, coolTemp:currentRecipe().coolTemp ?? 70};
    for (const [key, fallback] of Object.entries(defaults)) el[key].value = item[key] ?? fallback;
    setTemps(temperatures.map(key => Number(el[key].value)));
    $('beans').value = item.beans || ''; $('roast').value = item.roast || '';
    activeBag=readBags().find(b=>b.id===item.bagId)?.id||'';renderBags();
    renderRecipes(); updateInfo(); saveSettings();
    location.hash = 'brew';
    return true;
  }
  function methodName(item) {
    if (item.recipe==='custom') return item.definition.name;
    return localized(RECIPES[item.recipe].name) + (item.recipe==='kasuya' ? ` · ${t(item.balance)} · ${t(item.strength)}` : '');
  }
  function brewDetails(item) {
    const unit = (value, suffix) => value == null || value === '' ? '—' : `${value} ${suffix}`;
    const temp = value => value == null ? '—' : unit(displayTemp(value),$('unit').value);
    return {
      date:new Date(item.createdAt).toLocaleDateString(language === 'id' ? 'id-ID' : 'en-GB', {day:'numeric', month:'short',year:'numeric',hour:'2-digit',minute:'2-digit'}),
      beans:item.beans, roast:item.roast, method:methodName(item), rating:item.rating ? `${item.rating}/5` : '—',
      coffeeDose:unit(item.dose,'g'), ratio:`1:${item.ratio}`, grind:unit(item.grind,t('clicks')),
      waterTemp:temp(item.hotTemp), roomTemp:temp(item.roomTemp), finalTemp:temp(item.coolTemp), flavors:item.tags?.map(t).join(', '), tastingNote:item.note
    };
  }
  function renderComparison(entries) {
    const box = $('comparison'); box.replaceChildren();
    const pair = entries.filter(item => comparing.has(item.id)).map(item=>({
      ...brewDetails(item), technique:['gentle','even'].includes(item.dialReason)?t(item.dialReason+'Cue'):''
    }));
    box.hidden = !pair.length;
    if (!pair.length) return;
    if (pair.length === 1) box.append(node('p', t('pick')));
    else {
      const table = document.createElement('table');
      for (const key of Object.keys(pair[0])) {
        if (key==='technique' && !pair.some(data=>data.technique)) continue;
        const row = table.insertRow();
        if (['coffeeDose','ratio','grind','waterTemp','roomTemp','finalTemp','technique'].includes(key) && pair[0][key]!==pair[1][key]) row.className='changed';
        row.append(node('th', t(key)), ...pair.map(data => node('td', data[key] || '—')));
      }
      box.append(table);
    }
    box.append(action(t('clear'), () => { comparing.clear(); renderJournal(); }));
  }
  let periodDays=30;
  // Index local calendar days independently of daylight-saving changes.
  const dayMs=86400000;
  function dayIndex(date) {
    return Date.UTC(date.getFullYear(),date.getMonth(),date.getDate())/dayMs;
  }
  const monthIndex=date=>date.getFullYear()*12+date.getMonth();
  function insightNode(tag,cls,text='') {
    const element=node(tag,text);element.className=cls;return element;
  }
  function renderInsights(entries) {
    const root=$('insightContent'),now=new Date(),today=dayIndex(now);
    const locale=language==='id'?'id-ID':'en-GB';
    const number=n=>n.toLocaleString(locale,{maximumFractionDigits:2});
    const dateLabel=(day,options={day:'numeric',month:'short'})=>new Date(day*dayMs).toLocaleDateString(locale,{...options,timeZone:'UTC'});
    const card=(title,hint)=>{
      const box=insightNode('section','insight-card');box.append(node('h3',t(title)));
      if(hint) box.append(insightNode('p','hint',t(hint)));
      root.append(box);return box;
    };
    root.replaceChildren();
    for (const btn of $('periods').children) btn.setAttribute('aria-pressed',Number(btn.dataset.days)===periodDays);
    const all=entries.map(item=>{const date=new Date(item.createdAt);return {item,day:dayIndex(date),month:monthIndex(date)};}).filter(row=>row.day<=today);
    if (!all.length) {root.append(insightNode('p','hint',t('emptyJournal')));return;}
    const rows=all.filter(row=>!periodDays||row.day>today-periodDays);
    const rated=rows.filter(({item})=>item.rating>0);
    const average=items=>items.reduce((sum,{item})=>sum+item.rating,0)/items.length;
    const metrics=insightNode('div','insight-metrics');
    for(const [label,value] of [['brews',rows.length],['consumed',number(rows.reduce((sum,{item})=>sum+Number(item.dose),0))+' g'],['activeDays',new Set(rows.map(r=>r.day)).size],['averageScore',rated.length?'★ '+number(average(rated)):'—']]) {
      const stat=node('div','');stat.append(node('small',t(label)),node('strong',value));metrics.append(stat);
    }
    root.append(metrics);
    if (!rows.length) root.append(insightNode('p','hint',t('noPeriod')));
    const span=periodDays||12;
    const buckets=Array.from({length:span},(_,i)=>{
      const offset=span-1-i;
      const label=periodDays?dateLabel(today-offset):new Date(now.getFullYear(),now.getMonth()-offset,1).toLocaleDateString(locale,{month:'short',year:'2-digit'});
      return {label,count:0,grams:0,total:0,rated:0};
    });
    for(const {item,day,month} of rows) {
      const bucket=buckets[span-1-(periodDays?today-day:monthIndex(now)-month)];
      if(!bucket) continue;
      bucket.count++;bucket.grams+=Number(item.dose);
      if(item.rating>0){bucket.rated++;bucket.total+=item.rating;}
    }
    function plot(isRating) {
      const box=card(isRating?'ratingTrend':'activity',periodDays?'daily':'lastYear');
      const peak=isRating?5:Math.max(1,...buckets.map(b=>b.count));
      box.querySelector('.hint').textContent+=` · ${isRating?'★':t('brews')} 0–${peak}`;
      const chart=insightNode('div','brew-chart'),detail=insightNode('p','chart-detail');
      detail.setAttribute('aria-live','polite');
      const axis=insightNode('div','chart-axis');axis.append(node('span',buckets[0].label),node('span',buckets.at(-1).label));
      const controls=insightNode('div','chart-controls');
      const previous=action('‹',()=>chart.querySelector('[aria-pressed=true]')?.previousElementSibling?.click());
      const next=action('›',()=>chart.querySelector('[aria-pressed=true]')?.nextElementSibling?.click());
      previous.setAttribute('aria-label',t('previous'));next.setAttribute('aria-label',t('next'));
      controls.append(previous,detail,next);
      let last;
      for(const b of buckets) {
        const value=isRating?(b.rated?b.total/b.rated:0):b.count;
        const text=b.label+' · '+(isRating?(b.rated?`★ ${number(value)} · ${b.rated} ${t('ratedCount')}`:'—'):`${b.count} ${t('brews')} · ${number(b.grams)} g`);
        const btn=action('',()=>{
          for(const bar of chart.children) bar.setAttribute('aria-pressed',bar===btn);
          previous.disabled=!btn.previousElementSibling;next.disabled=!btn.nextElementSibling;
          detail.textContent=text;
        },false);
        btn.setAttribute('aria-label',text);btn.title=text;
        const bar=node('span','');bar.style.height=`${value/peak*100}%`;btn.append(bar);chart.append(btn);
        if(value) last=btn;
      }
      if(last){box.append(chart,axis,controls);last.click();}
      else box.append(insightNode('p','hint',t(isRating?'noRatings':'noMetric')));
    }
    if(rows.length) {plot(false);plot(true);}
    // Calendar has a fixed window so changing the summary range keeps its context.
    const calendar=card('calendar','calendarRange');
    const grid=insightNode('div','brew-calendar'),legend=insightNode('div','calendar-key'),selectedDay=insightNode('p','chart-detail');
    selectedDay.setAttribute('aria-live','polite');
    const days=new Map();
    for (const {day} of all) days.set(day,(days.get(day)||0)+1);
    const first=today-((now.getDay()+6)%7)-84;
    for(let i=0;i<7;i++) grid.append(node('small',dateLabel(first+i,{weekday:'narrow'})));
    for(let day=first;day<=today;day++) {
      const count=days.get(day)||0,text=`${dateLabel(day,{weekday:'short',day:'numeric',month:'short'})} · ${count} ${t('brews')}`;
      const btn=action('',()=>{
        grid.querySelector('[aria-pressed=true]')?.setAttribute('aria-pressed','false');
        btn.setAttribute('aria-pressed','true');selectedDay.textContent=text;
      },false);
      btn.title=text;btn.setAttribute('aria-label',text);btn.dataset.level=Math.min(4,count);grid.append(btn);
    }
    grid.lastChild.click();legend.append(node('span',t('low')));
    for(let n=0;n<=4;n++){const tile=node('i','');tile.dataset.level=n;legend.append(tile);}
    legend.append(node('span',t('high')));calendar.append(grid,legend,selectedDay);
    if (!rows.length) return;
    function ranking(title,labels) {
      const flavors=title==='flavors',box=card(title,flavors?'tagHint':'rankHint'),counts=new Map();
      for (const {item} of rows) for(const label of new Set(labels(item))) {
        if (!label) continue;
        const rank=counts.get(label)||{count:0,favorites:0};rank.count++;if(item.favorite)rank.favorites++;counts.set(label,rank);
      }
      const sorted=Array.from(counts).sort((a,b)=>b[1].count-a[1].count||b[1].favorites-a[1].favorites);
      if (!sorted.length) box.append(insightNode('p','hint',t('noMetric')));
      for(const [label,rank] of sorted.slice(0,flavors?tags.length:5)) {
        const line=insightNode('div','insight-rank');
        line.append(node('span',label),node('strong',`${rank.count}${!flavors&&rank.favorites?' · ♥ '+rank.favorites:''}`));
        const bar=node('meter','');bar.max=rows.length;bar.value=rank.count;bar.setAttribute('aria-label',label);line.append(bar);box.append(line);
      }
    }
    ranking('topMethods',item=>[methodName(item)]);
    ranking('topBeans',item=>[item.beans?.trim()]);
    ranking('flavors',item=>(item.tags||[]).map(t));
    const dial=card('dialStats'),byId=new Map(all.map(({item})=>[item.id,item]));
    const results={improved:0,unchanged:0,declined:0,unpaired:0};
    for(const {item} of rows) {
      if(!item.dialFrom) continue;
      const original=byId.get(item.dialFrom);
      if(!original?.rating||!item.rating||item===original) {results.unpaired++;continue;}
      const delta=item.rating-original.rating;
      results[delta>0?'improved':delta<0?'declined':'unchanged']++;
    }
    const paired=results.improved+results.unchanged+results.declined;
    if (!paired&&!results.unpaired) {dial.append(insightNode('p','hint',t('noTrials')));return;}
    dial.append(insightNode('strong','dial-score',paired?`${Math.round(100*results.improved/paired)}% (${results.improved}/${paired})`:'—'),insightNode('p','hint',t('dialHintStats')));
    for(const [key,count] of Object.entries(results)) {
      const line=insightNode('div','insight-rank');line.append(node('span',t(key)),node('strong',count));dial.append(line);
    }
  }
  for (const button of $('periods').children) button.onclick=()=>{periodDays=Number(button.dataset.days);renderJournal();};
  function renderJournal() {
    updateStars();
    $('tags').replaceChildren(...tags.map(key => action(t(key),event => {
      if (chosenTags.has(key)) chosenTags.delete(key); else chosenTags.add(key);
      event.currentTarget.setAttribute('aria-pressed',chosenTags.has(key));
    },chosenTags.has(key))));
    const bag=readBags().find(b=>b.id===filterBag);
    $('bagFilter').hidden=!bag;
    $('bagFilter').textContent=bag?`${bag.name} ×`:'';
    const entries = readJournal().filter(item=>knownRecipe(item) && (!bag||item.bagId===bag.id));
    if (!$('insightPanel').hidden) { renderInsights(entries);return; }
    const rated = entries.filter(item=>item.rating);
    const avg = rated.length ? (rated.reduce((sum,item)=>sum+item.rating,0)/rated.length).toFixed(1) : '—';
    $('stats').replaceChildren(node('strong',`${entries.length} ${t('brews')}`),node('strong',`★ ${avg} ${t('avg')}`));
    $('all').setAttribute('aria-pressed',!onlyFavorites);
    $('favorites').setAttribute('aria-pressed',onlyFavorites);
    renderComparison(entries);
    const visible = entries.filter(item => !onlyFavorites || item.favorite);
    const entryIds=new Set(entries.map(item=>item.id));
    el.journalList.replaceChildren();
    if (!visible.length) el.journalList.append(node('p',t(onlyFavorites ? 'noFavorites' : 'emptyJournal')));
    const today = new Date(), yesterday = new Date(); yesterday.setDate(today.getDate()-1);
    let previousDay;
    visible.reverse().forEach(item => {
      const date = new Date(item.createdAt), day = date.toDateString();
      if (day !== previousDay) {
        const label = day === today.toDateString() ? t('today') : day === yesterday.toDateString() ? t('yesterday') : date.toLocaleDateString(language,{dateStyle:'medium'});
        el.journalList.append(node('h3',label)); previousDay=day;
      }
      const row = document.createElement('article'); row.className = 'journal-entry';
      const info = brewDetails(item), content = document.createElement('div');
      content.append(node('time',info.date),node('h4',[item.beans || info.method,item.roast,item.rating && `★ ${info.rating}`].filter(Boolean).join(' · ')),
        node('p',[item.beans && info.method,info.coffeeDose,info.ratio,info.grind,info.waterTemp].filter(Boolean).join(' · ')),node('p',item.note || t('noNote')));
      if (info.flavors) {
        const chips = node('div',''); chips.className = 'chips';
        item.tags.forEach(tag => chips.append(node('small',t(tag)))); content.append(chips);
      }
      const favorite = action(item.favorite ? '♥' : '♡', () => {
        if (saveJournal(readJournal().map(entry => entry.id === item.id ? {...entry, favorite:!entry.favorite} : entry))) renderJournal();
      },!!item.favorite);
      favorite.setAttribute('aria-label', t('favorites'));
      const buttons = document.createElement('nav');
      const compare = action(t('compare'), () => {
        if (comparing.has(item.id)) comparing.delete(item.id); else comparing.add(item.id);
        renderJournal();
        if (comparing.size === 2) { $('comparison').focus(); $('comparison').scrollIntoView(); }
      }, comparing.has(item.id));
      compare.disabled = comparing.size === 2 && !comparing.has(item.id);
      const remove = action('×', () => {
        if (!confirm(t('removeAsk')) || !saveJournal(readJournal().filter(entry => entry.id !== item.id))) return;
        comparing.delete(item.id); renderJournal(); renderBags(); showToast(t('deleted'));
      });
      remove.setAttribute('aria-label',t('delete'));
      buttons.append(action(t('repeat'), () => reuse(item)),action('Dial-In',()=>openDial(item)),compare);
      if (item.dialFrom && dialReasons.includes(item.dialReason)) {
        content.append(node('p',`Dial-In · ${t(item.dialReason)}`));
        if (entryIds.has(item.dialFrom)) buttons.append(action(t('compareTrial'),()=>{
          comparing.clear();comparing.add(item.dialFrom);comparing.add(item.id);renderJournal();
          $('comparison').focus();$('comparison').scrollIntoView();
        }));
      }
      const cardButton=action('Brew Card',()=>openBrewCard(item));
      cardButton.setAttribute('aria-haspopup','dialog');
      buttons.append(cardButton,remove);
      row.append(content,favorite,buttons); el.journalList.appendChild(row);
    });
  }

  function openBrewCard(item) {
    const bag=readBags().find(b=>b.id===item.bagId);
    const switchMode=item.recipe==='custom'?item.definition.brewer==='Switch':RECIPES[item.recipe].brewer!=='V60';
    showBrewCard({item,info:brewDetails(item),roaster:bag?.roaster,switchMode,t});
  }
  $('all').onclick = () => {onlyFavorites=false; renderJournal();};
  el.languageBtn.onchange = () => {language=el.languageBtn.value;writePreference('ritual-language',language);translatePage();};
  $('add').onclick = () => {
    if (!valid()) return showToast(t('invalid'));
    populateBags();
    $('entry').showModal();
  };
  function theme() {
    document.documentElement.dataset.theme = $('theme').value;
    document.querySelector('meta[name=theme-color]').content = getComputedStyle(document.documentElement).getPropertyValue('--paper').trim();
  }
  matchMedia('(prefers-color-scheme:dark)').addEventListener('change',theme);
  $('theme').onchange = theme;
  $('unit').onchange = () => {
    const values = temperatures.map(key => fahrenheit() ? Number($(key).value) : Math.round(($(key).value-32)*100/1.8)/100);
    setTemps(values); translatePage();
  };
  $('screen').onchange = () => running && $('screen').checked ? lockScreen() : unlockScreen();
  $('vibration').onchange = () => showCueStatus();
  for(const key of preferences.filter(key=>!key.startsWith('default'))) $(key).addEventListener('change',storePrefs);
  $('apply').onclick = () => {
    for(const key of ['defaultDose','defaultGrind']) {
      $(key).required = true;
      if (!$(key).reportValidity()) return;
    }
    el.dose.value = $('defaultDose').value; el.grind.value = $('defaultGrind').value;
    storePrefs(); saveSettings(); updateInfo(); location.hash='brew';
  };
  let preparation;
  function finishPreparation() {
    if (!$('prestart').open) return;
    clearInterval(preparation); $('prestart').close(); openFocus(); startTimer();
  }
  $('skip').onclick=finishPreparation;
  $('prestart').onclose=()=>clearInterval(preparation);
  function beginOrLog() {
    if (!valid()) { $('advanced').open = true; showToast(t('invalid')); return; }
    if (!running && !base && activeBag) {
      const bag=readBags().find(b=>b.id===activeBag);
      if (!bag || remaining(bag,readJournal())<dose()) {renderBags();showToast(t('lowStock'));return;}
    }
    if (base >= currentRecipe().endTime) {
      closeFocus();
      $('add').click();
      return;
    }
    if (!running && !base && $('prepare').checked) {
      if (el.sound.checked) {
        try {
          audioCtx ||= new (window.AudioContext || window.webkitAudioContext)();
          audioCtx.resume().catch(()=>showCueStatus(['blockedSound']));
        } catch { showCueStatus(['blockedSound']); }
      }
      const end=performance.now()+3000;
      $('seconds').textContent='3'; $('prestart').showModal();
      preparation=setInterval(()=>{
        const left=Math.ceil((end-performance.now())/1000);
        if (left<=0) finishPreparation(); else $('seconds').textContent=left;
      },100);
      return;
    }
    openFocus();
    if (!running && !base) startTimer();
  }
  el.goBtn.addEventListener('click', () => {
    if (elapsed()>=currentRecipe().finishFrom && base<currentRecipe().endTime) {
      closeFocus();resetTimer();$('add').click();return;
    }
    if (running) pauseTimer();
    else if (base > 0 && base < currentRecipe().endTime) startTimer();
    else beginOrLog();
  });
  el.resetBtn.onclick = $('stop').onclick = () => {
    if (base < currentRecipe().endTime && !confirm(t('resetAsk'))) return;
    resetTimer(); closeFocus();
  };
  el.startBrew.addEventListener('click', beginOrLog);
  el.shareBtn.addEventListener('click', shareRecipe);
  $('profile').onchange = () => {
    setProfile(snapshot()); resetTimer(); renderRecipes(); updateInfo(); saveSettings();
  };
  [el.dose, el.ratio, el.grind, el.hotTemp, el.roomTemp, el.coolTemp].forEach(input => input.addEventListener('input', () => { saveSettings(); updateInfo(); }));
  el.noteForm.addEventListener('submit', event => {
    event.preventDefault();
    const items = readJournal();
    const bagId=$('bagSelect').value,bag=readBags().find(b=>b.id===bagId);
    if (!valid() || (bagId && (!bag||remaining(bag,items)<dose()))) {
      $('stockNotice').hidden=false;$('stockNotice').textContent=valid()?t('lowStock'):t('invalid');return;
    }
    items.push({ id: Date.now().toString(36) + Math.random().toString(36).slice(2, 7), recipe: selected, ...snapshot(), tags:[...chosenTags],
      dialFrom:trial?.item.id,dialReason:trial?.change.reason,
      bagId:bag?.id,beans:bag?.name??$('beans').value.trim(), roast:bag?.roast??$('roast').value, rating,
      note: el.noteInput.value.trim(), createdAt: new Date().toISOString() });
    if (!saveJournal(items)) return;
    clearTrial();
    activeBag='';filterBag='';if (bag) { $('beans').value='';$('roast').value=''; }renderBags();
    rating = 0; el.noteInput.value = ''; onlyFavorites = false; $('favorites').setAttribute('aria-pressed',false);
    chosenTags.clear(); $('entry').close();
    if (base >= currentRecipe().endTime) resetTimer();
    renderJournal(); location.hash='notes'; showToast(t('saved'));
  });
  document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible' && running && navigator.wakeLock && !wakeLock) lockScreen(); });

  document.querySelectorAll('.input-unit').forEach(unit => {
    const field = unit.parentElement, input = unit.querySelector('input');
    const label = document.createElement('label');
    label.htmlFor = input.id;
    label.append(field.firstElementChild);
    if (input.id === 'ratio') {
      unit.querySelector('span').remove();
      label.append(' (1 : x)');
    }
    const suffix = unit.querySelector('b');
    if (suffix) label.append(' (', suffix, ')');
    const group = document.createElement('div');
    group.className = 'field';
    field.replaceWith(group);
    group.append(label, unit);
    input.inputMode = input.step === '0.5' ? 'decimal' : 'numeric';
    for (const action of ['minus', 'plus']) {
      const button = document.createElement('button');
      button.type = 'button'; button.className = 'adjust'; button.dataset.action = action;
      button.textContent = action === 'minus' ? '−' : '+';
      button.addEventListener('click', () => {
        if (input.step === 'any') input.value = Math.min(+input.max, Math.max(+input.min, Math.round((+input.value + (action==='minus' ? -1 : 1))*10)/10));
        else if (action === 'minus') input.stepDown(); else input.stepUp();
        input.dispatchEvent(new Event('input', { bubbles: true }));
      });
      if (action === 'minus') unit.prepend(button); else unit.append(button);
    }
  });
  // A journal entry carries its own recipe so later edits cannot change an old brew.
  let customPlan, editingId, collection={items:[],pins:[]};
  const knownRecipe = item => item && (item.recipe==='custom' ? validDefinition(item.definition) : Object.hasOwn(RECIPES,item.recipe));
  function validDefinition(d) {
    const range=(v,min,max)=>Number.isFinite(v) && v>=min && v<=max;
    const text=(s,max)=>typeof s==='string' && s.trim().length>0 && s.length<=max;
    return d && text(d.name,48) && ['V60','Switch','iced'].includes(d.brewer) &&
      range(d.dose,5,40) && Number.isInteger(d.dose*2) && range(d.ratio,8,25) && Number.isInteger(d.ratio*10) &&
      range(d.temp,60,100) && range(d.cool,0,d.temp) && Number.isInteger(d.end) && range(d.end,1,5999) &&
      Array.isArray(d.steps) && d.steps.length>0 && d.steps.length<=24 && d.steps.every((s,i)=>
        s && text(s.text,120) && Number.isInteger(s.at) && (i ? s.at>d.steps[i-1].at : s.at===0) && s.at<d.end &&
        range(s.grams,0,1000) && ['Buka','Tutup'].includes(s.sw) && ['hot','cool'].includes(s.temp)) && d.steps.some(s=>s.grams>0);
  }
  function isCurrentCopy(d) { return selected==='custom' && JSON.stringify(d)===JSON.stringify(custom); }
  function setCustom(d) {
    custom=d;
    const switchMode=d.brewer==='Switch';
    const steps=d.steps.map(s=>({t:s.at,label:fmt(s.at),text:s.text,pourRatio:s.grams,
      sw:switchMode?s.sw:null,temp:switchMode && (s.grams || s.text.includes('{room}'))?s.temp:s.grams?'hot':null,note:s.grams?t('waterTemp'):t('step')}));
    const weight=steps.reduce((sum,s)=>sum+s.pourRatio,0);
    const hot=steps.reduce((sum,s)=>sum+(s.temp==='hot'?s.pourRatio:0),0);
    if (d.brewer==='iced') steps.push({...RECIPES.iced.steps.at(-1),t:d.end,label:fmt(d.end)});
    else if (switchMode) steps.push(stage(d.end,0,'Sajikan kopi','Serve coffee','Selesai','Done'));
    else steps.push(serve(d.end));
    customPlan={name:d.name,brewer:switchMode?'Switch':'V60',totalRatio:d.ratio,hotRatio:d.ratio*hot/weight,hotTemp:d.temp,coolTemp:d.cool,endTime:d.end,steps};
  }
  try {
    const stored=JSON.parse(readPreference('brew-collection'));
    if (Array.isArray(stored?.items) && stored.items.every(d=>validDefinition(d) && typeof d.id==='string') && Array.isArray(stored.pins)) collection=stored;
  } catch {}
  function persist(items,pins) {
    try { localStorage.setItem('brew-collection',JSON.stringify({items,pins})); }
    catch { if ($('editor').open) $('recipeError').textContent=t('storeFail'); else showToast(t('storeFail')); return false; }
    collection={items,pins}; renderRecipes(); return true;
  }
  function renderLibrary() {
    const {items,pins}=collection, list=el.recipeOptions;
    $('libraryTitle').textContent=t(page);
    const search=$('searchRecipe').value.trim().toLowerCase();
    const recent=readJournal().filter(knownRecipe).at(-1);
    $('recent').hidden=!recent || !!search || page==='collection';
    if (recent) {
      const info=brewDetails(recent);
      $('recent').replaceChildren(node('small',t('recent')),node('strong',`${info.method} · ${info.coffeeDose} · ${info.ratio}`));
      $('recent').onclick=()=>reuse(recent);
    }
    list.replaceChildren();
    const groups=new Map([['favorites',[]],['mine',[]],['V60',[]],['Hario Switch',[]]]);
    const catalog=[...items.map(d=>[d.id,d,true]),...Object.entries(RECIPES)];
    for (const [key,r,own] of catalog) {
      const name=localized(r.name), brewer=own?r.brewer:r.brewer||'Hario Switch', pinned=pins.includes(key);
      const group=pinned?'favorites':own?'mine':brewer;
      const detail=own?`${brewer} · ${r.dose} g · 1:${r.ratio}`:localized(r.description);
      if (page==='collection' && !pinned && !own) continue;
      if (![name,brewer,detail,r.author||(!own&&!r.brewer&&!r.finishFrom?'Tetsu Kasuya':'')].join(' ').toLowerCase().includes(search)) continue;
      const card=node('article','');card.className='library-card';
      const use=action('',()=>chooseRecipe(own?'custom':key,own?r:null));
      use.className='recipe-use';use.append(node('strong',name),node('small',`${own?fmt(r.end):durationText(r)} · ${detail}`));
      if (own?isCurrentCopy(r):selected===key) card.classList.add('selected');
      const pin=action(pinned?'★':'☆',()=>persist(items,pinned?pins.filter(id=>id!==key):[key,...pins]),pinned);
      pin.setAttribute('aria-label',`${t('favorites')} · ${name}`);pin.className='pin';
      const controls=node('div','');controls.className='recipe-controls';
      if (own) controls.append(action(t('edit'),()=>openEditor(r,r.id)));
      controls.append(action(t('duplicate'),()=>{
        const copy=own?r:copyBuiltin(key);
        openEditor({...copy,name:copy.name.slice(0,38)+(language==='id'?' · Salinan':' · Copy')});
      }));
      if (own) controls.append(action(t('exportRecipe'),()=>{
        const a=node('a','');a.href=URL.createObjectURL(new Blob([JSON.stringify({format:'brew-recipe',version:1,recipe:r})],{type:'application/json'}));
        a.download='brew-recipe.json';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),60000);
      }),action(language==='id'?'Hapus':'Delete',()=>{
        if (confirm(t('removeRecipe'))) persist(items.filter(d=>d.id!==key),pins.filter(id=>id!==key));
      }));
      card.append(use,pin,controls);groups.get(group).push(card);
    }
    for (const [title,cards] of groups) if (cards.length) list.append(node('h3',t(title).replace('♥','★')),...cards);
    if (!list.children.length) list.append(node('p',t(search?'noResults':'emptyRecipes')));
  }
  $('searchRecipe').oninput=renderLibrary;
  $('saveCopy').onclick=()=>openEditor(custom);
  window.addEventListener('storage',event=>{
    if (event.key==='brew-collection') {
      try {
        const other=JSON.parse(event.newValue);
        if (Array.isArray(other?.items) && other.items.every(validDefinition) && Array.isArray(other.pins)) {
          collection=other;renderRecipes();
        }
      } catch {}
    }
  });
  function copyBuiltin(key) {
    const r=RECIPES[key], grams=r.dose??(el.dose.validity.valid?dose():15), factor=key==='iced'?0.6:1;
    const sum=r.steps.reduce((n,s)=>n+(s.pourRatio||0),0);
    return {name:localized(r.name),brewer:key==='iced'?'iced':r.brewer||'Switch',dose:grams,ratio:r.totalRatio,temp:r.hotTemp||90,cool:r.coolTemp||70,end:r.endTime,
      steps:r.steps.slice(0,-1).map(s=>({at:s.t,text:localized(s.text),grams:+((s.pourRatio||0)*grams*r.totalRatio*factor/sum).toFixed(3),sw:s.sw||'Buka',temp:s.temp||'hot'}))};
  }
  const toSeconds=value=>{const [m,s]=value.split(':');return Number(m)*60+Number(s);};
  function addStep(s) {
    const row=node('fieldset',''); row.className='custom-step';
    const at=node('input',''),grams=node('input',''),text=node('input','');
    at.pattern='[0-9]{1,2}:[0-5][0-9]';at.value=fmt(s.at);at.required=true;at.setAttribute('aria-label','m:ss');
    Object.assign(grams,{type:'number',min:0,max:1000,step:'any',required:true,value:s.grams});grams.setAttribute('aria-label','g');
    Object.assign(text,{required:true,maxLength:120,value:s.text,placeholder:t('instruction')});text.setAttribute('aria-label',t('instruction'));
    const sw=node('select',''),temp=node('select','');
    sw.add(new Option(t('open'),'Buka'));sw.add(new Option(t('close'),'Tutup'));sw.value=s.sw;
    temp.add(new Option(t('hot'),'hot'));temp.add(new Option(t('cool'),'cool'));temp.value=s.temp;
    sw.setAttribute('aria-label','Switch');temp.setAttribute('aria-label',t('waterTemp'));
    const buttons=node('div','');
    function move(other) {
      if (!other) return;
      const a=other.querySelector('input');[at.value,a.value]=[a.value,at.value];
      if (other===row.previousElementSibling) other.before(row);else other.after(row);
      previewPours();
    }
    for (const [symbol,label,fn] of [['↑','up',()=>move(row.previousElementSibling)],['↓','down',()=>move(row.nextElementSibling)],['×','delete',()=>{row.remove();previewPours();}]]) {
      const button=action(symbol,fn);button.setAttribute('aria-label',t(label));buttons.append(button);
    }
    const timeLabel=node('label','m:ss'),gramLabel=node('label','g');
    timeLabel.append(at);gramLabel.append(grams);
    row.append(timeLabel,gramLabel,buttons,text,sw,temp);$('customSteps').append(row);
    buttons.draggable=true;
    buttons.ondragstart=e=>{dragged=row;e.dataTransfer.setData('text/plain',at.value);};
    buttons.ondragend=()=>{dragged=null;};
    row.ondragover=e=>{if(dragged) e.preventDefault();};
    row.ondrop=e=>{
      if (!dragged || dragged===row) return;
      e.preventDefault();
      const times=Array.from($('customSteps').children,r=>r.querySelector('input').value);
      if (dragged.compareDocumentPosition(row)&Node.DOCUMENT_POSITION_FOLLOWING) row.after(dragged); else row.before(dragged);
      Array.from($('customSteps').children).forEach((r,i)=>r.querySelector('input').value=times[i]);
      previewPours();
    };
    row.read=()=>({at:toSeconds(at.value),grams:+grams.value,text:text.value.trim(),sw:sw.value,temp:temp.value});
  }
  let dragged;
  function previewPours() {
    const total=$('customDose').value*$('customRatio').value;
    const target=Math.round(total)-($('customBrewer').value==='iced'?Math.round(total*0.4):0);
    const grams=Array.from($('customSteps').children,row=>row.read().grams).filter(n=>n>0);
    const sum=grams.reduce((a,b)=>a+b,0);
    let weight=0,previous=0;
    const pours=grams.map(g=>{weight+=g;const next=Math.round(weight/sum*target);const delta=next-previous;previous=next;return delta;});
    $('pourPreview').textContent=pours.length?`${pours.join(' + ')} = ${target} g`:'—';
    $('addStep').disabled=$('customSteps').children.length>=24;
  }
  $('recipeForm').oninput=previewPours;
  function brewerChanged() {
    const hide=$('customBrewer').value!=='Switch';
    $('coolField').hidden=$('customCool').disabled=hide;
    $('customSteps').classList.toggle('no-switch',hide);
    previewPours();
  }
  $('customBrewer').onchange=brewerChanged;
  $('addStep').onclick=()=>{
    const steps=$('customSteps'); if (steps.children.length>=24) return;
    const at=steps.children.length?(steps.lastElementChild.read().at||0)+30:0;
    addStep({at,grams:0,text:'',sw:'Buka',temp:'hot'});
    previewPours();
    if (at>=toSeconds($('endAt').value)) $('endAt').value=fmt(at+30);
    steps.lastElementChild.querySelectorAll('input')[2].focus();
  };
  function openEditor(d,id) {
    editingId=id;
    $('editTitle').textContent=id?t('edit'):t('create').replace('+ ','');$('recipeError').textContent='';
    $('customName').value=d.name;$('customBrewer').value=d.brewer;$('customDose').value=d.dose;
    $('customRatio').value=d.ratio;$('customTemp').value=d.temp;$('customCool').value=d.cool;$('customCool').required=true;
    $('endAt').value=fmt(d.end);$('customSteps').replaceChildren();d.steps.forEach(addStep);brewerChanged();
    $('editor').showModal();$('editor').scrollTop=0;
  }
  $('createRecipe').onclick=()=>openEditor({name:'',brewer:'V60',dose:15,ratio:16,temp:92,cool:70,end:150,steps:[
    {at:0,text:'Bloom',grams:45,sw:'Buka',temp:'hot'},{at:30,text:t('hotWater'),grams:195,sw:'Buka',temp:'hot'}]});
  $('recipeForm').onsubmit=event=>{
    event.preventDefault();
    const d={id:editingId||crypto.randomUUID(),name:$('customName').value.trim(),brewer:$('customBrewer').value,dose:+$('customDose').value,ratio:+$('customRatio').value,temp:+$('customTemp').value,
      cool:$('customCool').disabled?Math.min(70,+$('customTemp').value):+$('customCool').value,end:toSeconds($('endAt').value),steps:Array.from($('customSteps').children,row=>row.read())};
    if (!validDefinition(d) || (d.brewer==='Switch' && d.cool<readTemp('roomTemp'))) { $('recipeError').textContent=t('badRecipe');return; }
    $('searchRecipe').value='';
    if (persist([d,...collection.items.filter(item=>item.id!==editingId)],collection.pins)) {
      $('editor').close(); if (!running && !base) chooseRecipe('custom',d);
    }
  };
  $('importRecipe').onclick=()=>$('recipeFile').click();
  $('recipeFile').onchange=async event=>{
    const file=event.target.files[0];event.target.value='';if (!file) return;
    try {
      if (file.size>65536) throw Error();
      const data=JSON.parse(await file.text());
      if (data.format!=='brew-recipe'||data.version!==1||!validDefinition(data.recipe)) throw Error();
      openEditor(data.recipe);
    } catch {showToast(t('invalidRecipe'));}
  };
  function recipeParams() {
    return new URLSearchParams(location.hash.startsWith('#plan=')?location.hash.slice(6):location.search);
  }
  // Stock is derived from linked journal entries, never deducted by the timer.
  let activeBag='',filterBag='',editingBag='';
  const bagFields=['Name','Roaster','Origin','Process','Variety','Altitude','Roast','Date','Weight'];
  $('bagRoast').replaceChildren(...Array.from($('roast').options,o=>o.cloneNode(true)));
  function localDay() {
    const now=new Date();
    return new Date(now.getTime()-now.getTimezoneOffset()*60000).toISOString().slice(0,10);
  }
  function validBag(b) {
    const text=(v,max)=>typeof v==='string' && v.length<=max;
    return b && text(b.id,64) && b.id.length>0 && text(b.name,80) && b.name.trim().length>0 &&
      text(b.roaster,80) && text(b.origin,80) && text(b.process,50) && text(b.variety,50) &&
      text(b.altitude,4) && (b.altitude==='' || (/^\d+$/.test(b.altitude) && +b.altitude<=5000)) &&
      Array.from($('roast').options).some(o=>o.value===b.roast) &&
      Number.isFinite(b.weight) && b.weight>=0.1 && b.weight<=100000 &&
      (b.date==='' || (text(b.date,10) && /^\d{4}-\d{2}-\d{2}$/.test(b.date) && b.date>='1900-01-01' &&
        Number.isFinite(Date.parse(b.date)) && new Date(b.date).toISOString().slice(0,10)===b.date));
  }
  function readBags() {
    try {const bags=JSON.parse(localStorage.getItem('brew-bags')||'[]');return bags.filter(validBag);} catch {return [];}
  }
  function writeBags(bags) {
    try {localStorage.setItem('brew-bags',JSON.stringify(bags));return true;} catch {return false;}
  }
  function remaining(bag,entries) {
    const used=entries.reduce((sum,item)=>sum+(item?.bagId===bag.id?Number(item.dose):0),0);
    return Math.round((bag.weight-used)*100)/100;
  }
  function editBag(bag) {
    editingBag=bag?.id||'';$('bagForm').reset();$('bagError').textContent='';$('bagDate').max=localDay();
    if (bag) for (const field of bagFields) $('bag'+field).value=bag[field.toLowerCase()];
    $('bagEditor').showModal();$('bagEditor').scrollTop=0;
  }
  $('newBag').onclick=()=>editBag();
  $('bagForm').onsubmit=event=>{
    event.preventDefault();
    const bag={id:editingBag||crypto.randomUUID()};
    for (const field of bagFields) bag[field.toLowerCase()]=$('bag'+field).value.trim();
    bag.weight=Number(bag.weight);
    if (!validBag(bag)||bag.date>localDay()||remaining(bag,readJournal())<0) { $('bagError').textContent=t('invalidBag');return; }
    if (!writeBags([bag,...readBags().filter(b=>b.id!==bag.id)])) { $('bagError').textContent=t('storeFail');return; }
    $('bagSearch').value='';$('bagEditor').close();renderBags();
  };
  function bagLabel(bag,entries) {
    return [bag.name,bag.roaster,bag.date,`${remaining(bag,entries)} g`].filter(Boolean).join(' · ');
  }
  function renderBags() {
    const list=$('bagList'),query=$('bagSearch').value.trim().toLowerCase(),bags=readBags(),entries=readJournal();
    const selectedBag=bags.find(b=>b.id===activeBag);
    if (!selectedBag) activeBag='';
    $('activeBag').hidden=!selectedBag;
    $('activeBag').textContent=selectedBag?`${selectedBag.name} · ${remaining(selectedBag,entries)} g ×`:'';
    $('activeBag').setAttribute('aria-label',`${t('unlink')}: ${$('activeBag').textContent}`);
    list.replaceChildren();
    for (const bag of bags) {
      const info=[bag.roaster,bag.origin,bag.variety,bag.altitude && bag.altitude+' m',bag.process,bag.roast].filter(Boolean).join(' · ');
      if (!`${bag.name} ${info}`.toLowerCase().includes(query)) continue;
      const card=node('article','');card.className='bag-card card';
      const history=entries.filter(e=>e?.bagId===bag.id&&knownRecipe(e));
      const rated=history.filter(e=>e.rating>0).sort((a,b)=>b.rating-a.rating);
      const left=remaining(bag,entries),meter=node('progress','');
      meter.max=bag.weight;meter.value=Math.max(0,left);meter.setAttribute('aria-label',t('remaining'));
      card.append(node('h3',bag.name));
      if (info) card.append(node('p',info));
      if (bag.date) {
        const days=Math.max(0,(Date.parse(localDay())-Date.parse(bag.date))/86400000);
        card.append(node('p',`${bag.date} · ${days} ${language==='en' && days===1?'day since roast':t('daysOld')}`));
      }
      card.append(node('strong',`${t('remaining')} ${left} / ${bag.weight} g`),meter);
      if (rated.length) {
        const avg=(rated.reduce((n,e)=>n+e.rating,0)/rated.length).toFixed(1);
        card.append(node('p',`★ ${avg} · ${t('bestBrew')}: ${brewDetails(rated[0]).method} (${rated[0].rating}/5)`));
      }
      const controls=node('div','');controls.className='bag-actions';
      const use=action(t('useBag'),()=>{activeBag=bag.id;renderBags();location.hash='brew';});
      use.disabled=left<5 || running || base>0;
      const historyButton=action(`${t('history')} (${history.length})`,()=>{
        filterBag=bag.id;onlyFavorites=false;comparing.clear();location.hash='notes';
      });
      historyButton.disabled=!history.length;
      const remove=action(language==='id'?'Hapus':'Delete',()=>{
        if (!confirm(t('removeBag'))) return;
        if (!writeBags(readBags().filter(b=>b.id!==bag.id))) return showToast(t('storeFail'));
        if (activeBag===bag.id) activeBag='';renderBags();
      });
      controls.append(use,historyButton,action(t('edit'),()=>editBag(bag)),remove);card.append(controls);list.append(card);
    }
    if (!list.children.length) list.append(node('p',query?(language==='id'?'Biji kopi tidak ditemukan.':'No matching beans.'):t('noBags')));
  }
  $('bagSearch').oninput=renderBags;
  $('bagFilter').onclick=()=>{filterBag='';onlyFavorites=false;comparing.clear();renderJournal();};
  $('activeBag').onclick=()=>{activeBag='';renderBags();};
  function populateBags() {
    const bags=readBags(),entries=readJournal(),select=$('bagSelect');
    $('bagChoice').hidden=!bags.length;
    select.replaceChildren(new Option(t('manualBag'),''),...bags.map(b=>new Option(bagLabel(b,entries),b.id)));
    select.value=bags.some(b=>b.id===activeBag)?activeBag:'';
    select.onchange();
  }
  $('bagSelect').onchange=()=>{
    const bag=readBags().find(b=>b.id===$('bagSelect').value);
    $('beans').closest('label').hidden=$('roast').closest('label').hidden=!!bag;
    $('stockNotice').hidden=!bag;
    if (!bag) return;
    const left=remaining(bag,readJournal())-dose();
    $('stockNotice').textContent=left<0?t('lowStock'):`${t('afterBrew')}: ${Number(left.toFixed(2))} g`;
  };
  window.addEventListener('storage',e=>{
    if (['brew-bags','ritual-journal'].includes(e.key)) {renderBags();renderJournal();}
  });
  let prefs = {};
  try { prefs = JSON.parse(readPreference('ritual-prefs') || '{}') || {}; } catch {}
  for (const key of preferences) if (key in prefs) {
    if ($(key).type === 'checkbox') $(key).checked = prefs[key]; else $(key).value = prefs[key];
  }
  $('mute').setAttribute('aria-pressed',el.sound.checked);
  $('vibration').disabled = !navigator.vibrate;
  $('screen').disabled = !navigator.wakeLock;
  loadSettings();
  const params = recipeParams();
  if (prefs.defaultDose && !params.has('dose') && selected!=='custom' && !isImmersion()) el.dose.value=prefs.defaultDose;
  if (prefs.defaultGrind && !params.has('grind') && !isImmersion()) el.grind.value=prefs.defaultGrind;
  setTemps(temperatures.map(key => Number($(key).value)));
  $('timeline').open = matchMedia('(min-width:900px)').matches;
  theme();translatePage();navigate();
})();
