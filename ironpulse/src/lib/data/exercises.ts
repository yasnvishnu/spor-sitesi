import type { Exercise } from "@/types/fitness";

export const BUILTIN_EXERCISES: Exercise[] = [
  // GÖĞÜS (CHEST)
  {
    id: "bench-press",
    userId: null,
    name: "Barbell Bench Press",
    primaryMuscle: "Göğüs",
    secondaryMuscles: ["Omuz", "Triceps"],
    category: "Compound",
    equipment: "Barbell",
    description:
      "Üst vücut itiş gücünün temel bileşik hareketi; pektoralis majör, ön omuz ve tricepsi yüksek yükle geliştirir.",
    instructions: [
      "Kürek kemiklerini geriye ve aşağıya sabitleyip göğsü yukarı kaldırın.",
      "Barı omuz genişliğinin biraz dışından kavrayın, bilekleri düz tutun.",
      "Barı kontrollü şekilde göğsün alt-orta çizgisine indirin ve dirsekleri ~45° açıda tutun.",
      "Ayaklardan zemini iterek barı yukarı doğru patlayıcı biçimde presleyin.",
    ],
    isCustom: false,
  },
  {
    id: "incline-dumbbell-press",
    userId: null,
    name: "Incline Dumbbell Press",
    primaryMuscle: "Göğüs",
    secondaryMuscles: ["Omuz", "Triceps"],
    category: "Compound",
    equipment: "Dumbbell",
    description:
      "30–45 derece eğimli sehpada üst göğüs liflerini hedefleyen serbest ağırlık itiş hareketi.",
    instructions: [
      "Sehpayı 30° eğime ayarlayın ve sırtınızı sıkıca yaslayın.",
      "Dambılları omuz hizasının biraz yanından kontrollü şekilde indirin.",
      "Alt noktada göğüste tam esneme hissedip dirsekleri kilitlemeden yukarı itin.",
    ],
    isCustom: false,
  },
  {
    id: "dumbbell-bench-press",
    userId: null,
    name: "Flat Dumbbell Press",
    primaryMuscle: "Göğüs",
    secondaryMuscles: ["Omuz", "Triceps"],
    category: "Compound",
    equipment: "Dumbbell",
    description:
      "Her iki kolun bağımsız çalıştığı, simetri ve derin hareket açıklığı sağlayan düz sehpa göğüs presi.",
    instructions: [
      "Dambılları dizlerinizden destek alarak başlangıç pozisyonuna getirin.",
      "Kürek kemiklerini sehpaya kilitleyin ve dambılları hafif içe dönük tutun.",
      "Kontrollü iniş sonrası göğsü sıkarak yukarı itin.",
    ],
    isCustom: false,
  },
  {
    id: "chest-press-machine",
    userId: null,
    name: "Chest Press Machine",
    primaryMuscle: "Göğüs",
    secondaryMuscles: ["Omuz", "Triceps"],
    category: "Compound",
    equipment: "Machine",
    description:
      "Stabil hat üzerinde güvenli tükenişe gitmeyi sağlayan makine göğüs presi.",
    instructions: [
      "Koltuk yüksekliğini tutamaklar orta göğüs hizasına gelecek şekilde ayarlayın.",
      "Omuzları öne düşürmeden sırtı pede yaslayın.",
      "İtiş sonunda 1 saniye sıkıp kontrollü geri dönün.",
    ],
    isCustom: false,
  },
  {
    id: "cable-fly",
    userId: null,
    name: "Cable Chest Fly",
    primaryMuscle: "Göğüs",
    secondaryMuscles: ["Omuz"],
    category: "Isolation",
    equipment: "Cable",
    description:
      "Tüm hareket açıklığı boyunca sabit gerilim sağlayan izolasyon göğüs açış hareketi.",
    instructions: [
      "Kabloları göğüs/omuz hizasına ayarlayın ve bir adım öne çıkın.",
      "Dirsekleri hafif bükülü sabit açıda tutarak kolları önde birleştirin.",
      "Açılışta göğüs kaslarının tam gerilmesini hissedin.",
    ],
    isCustom: false,
  },
  {
    id: "pec-deck-fly",
    userId: null,
    name: "Pec Deck Machine Fly",
    primaryMuscle: "Göğüs",
    secondaryMuscles: [],
    category: "Isolation",
    equipment: "Machine",
    description:
      "Göğüs kaslarını izole ederek iç ve orta göğüs aktivasyonunu maksimize eden makine açışı.",
    instructions: [
      "Koltuğu kollar yere paralel olacak biçimde ayarlayın.",
      "Dirsekleri hafif kırık tutup kolları önde buluşturun.",
      "Tepe noktada göğsü 1 saniye izometrik sıkın.",
    ],
    isCustom: false,
  },
  {
    id: "dips-chest",
    userId: null,
    name: "Weighted / Bodyweight Dips",
    primaryMuscle: "Göğüs",
    secondaryMuscles: ["Triceps", "Omuz"],
    category: "Compound",
    equipment: "Bodyweight",
    description:
      "Gövdeyi hafif öne eğerek alt göğüs ve tricepsi güçlü biçimde çalıştıran vücut ağırlığı hareketi.",
    instructions: [
      "Paralel barları kavrayıp gövdeyi yaklaşık 20–30° öne eğin.",
      "Omuzlar dirsek hizasının biraz altına inene dek kontrollü alçalın.",
      "Göğüs ve triceps gücüyle başlangıç noktasına yükselin.",
    ],
    isCustom: false,
  },
  {
    id: "push-up",
    userId: null,
    name: "Push-Up (Şınav)",
    primaryMuscle: "Göğüs",
    secondaryMuscles: ["Triceps", "Omuz", "Karın"],
    category: "Compound",
    equipment: "Bodyweight",
    description:
      "Her yerde uygulanabilen klasik göğüs, ön omuz, triceps ve core stabilizasyon egzersizi.",
    instructions: [
      "Elleri omuz genişliğinin biraz dışına yerleştirin, gövdeyi düz hat yapın.",
      "Karın ve kalçayı sıkılı tutarak göğsü yere yaklaştırın.",
      "Dirsekleri yana aşırı açmadan yeri iterek yukarı kalkın.",
    ],
    isCustom: false,
  },

  // SIRT (BACK)
  {
    id: "deadlift",
    userId: null,
    name: "Conventional Deadlift",
    primaryMuscle: "Sırt",
    secondaryMuscles: ["Bacak", "Karın", "Diğer"],
    category: "Compound",
    equipment: "Barbell",
    description:
      "Posterior zincirin (bel, sırt, kalça, arka bacak) en yüksek mekanik yük üreten temel kuvvet hareketi.",
    instructions: [
      "Ayakları kalça genişliğinde açın, barı orta ayağın üzerine konumlandırın.",
      "Kalçayı geriye itip barı tutun, göğsü açıp lat kaslarını sıkın (barı bükermiş gibi).",
      "Karın içi basıncı oluşturup zemini ayaklarla iterek barı bacaklara yakın kaldırın.",
      "Üstte belden aşırı geriye yaslanmadan kalçayı kilitleyin.",
    ],
    isCustom: false,
  },
  {
    id: "barbell-row",
    userId: null,
    name: "Barbell Bent-Over Row",
    primaryMuscle: "Sırt",
    secondaryMuscles: ["Biceps", "Omuz"],
    category: "Compound",
    equipment: "Barbell",
    description:
      "Sırt kalınlığı ve kanat genişliği için temel serbest ağırlık çekiş hareketi.",
    instructions: [
      "Dizleri hafif büküp gövdeyi 45° civarı öne eğin, omurgayı nötr tutun.",
      "Barı karın-alt göğüs arasına doğru dirsekleri geriye çekerek getirin.",
      "İvmelenmeden kontrollü şekilde aşağı indirin.",
    ],
    isCustom: false,
  },
  {
    id: "pull-up",
    userId: null,
    name: "Pull-Up (Barfiks)",
    primaryMuscle: "Sırt",
    secondaryMuscles: ["Biceps", "Omuz"],
    category: "Compound",
    equipment: "Bodyweight",
    description:
      "Latissimus dorsi genişliğini ve göreceli üst vücut kuvvetini geliştiren dikey çekiş hareketi.",
    instructions: [
      "Barı omuz genişliğinin dışında avuçlar karşıya bakacak şekilde kavrayın.",
      "Önce kürek kemiklerini aşağı bastırıp göğsü bara doğru çekin.",
      "Çene barı geçtikten sonra kollar tam açılana dek kontrollü inin.",
    ],
    isCustom: false,
  },
  {
    id: "lat-pulldown",
    userId: null,
    name: "Lat Pulldown",
    primaryMuscle: "Sırt",
    secondaryMuscles: ["Biceps"],
    category: "Compound",
    equipment: "Cable",
    description:
      "Ayarlanabilir direnç ile kanat (lat) kaslarını hedefleyen kontrollü dikey çekiş egzersizi.",
    instructions: [
      "Diz pedini sıkıca sabitleyin ve barı geniş tutuşla kavrayın.",
      "Gövdeyi hafif geriye alıp dirsekleri kalçaya doğru bastırarak üst göğse çekin.",
      "Kolları kontrollü uzatıp üstte omuzları serbest bırakın.",
    ],
    isCustom: false,
  },
  {
    id: "seated-cable-row",
    userId: null,
    name: "Seated Cable Row",
    primaryMuscle: "Sırt",
    secondaryMuscles: ["Biceps", "Omuz"],
    category: "Compound",
    equipment: "Cable",
    description:
      "Orta sırt, romboid ve lat kaslarını çalıştıran yatay kablo çekişi.",
    instructions: [
      "Gövdeyi dik tutun, alt sırtı yuvarlamadan tutamağı kavrayın.",
      "Dirsekleri gövdeye yakın tutup kürek kemiklerini arkada birleştirin.",
      "Ağırlığı kontrollü şekilde öne salın.",
    ],
    isCustom: false,
  },
  {
    id: "single-arm-dumbbell-row",
    userId: null,
    name: "Single-Arm Dumbbell Row",
    primaryMuscle: "Sırt",
    secondaryMuscles: ["Biceps"],
    category: "Compound",
    equipment: "Dumbbell",
    description:
      "Tek taraflı dengesizlikleri gideren ve maksimum lat esnemesi sunan dambıl çekişi.",
    instructions: [
      "Bir diz ve elinizi sehpaya koyup sırtı yere paralel konuma getirin.",
      "Dambılı kalça cebine doğru yay çizerek çekin.",
      "Alt noktada lat kasını tam uzatıp tekrar çekin.",
    ],
    isCustom: false,
  },
  {
    id: "t-bar-row-machine",
    userId: null,
    name: "Chest-Supported Row Machine",
    primaryMuscle: "Sırt",
    secondaryMuscles: ["Biceps", "Omuz"],
    category: "Compound",
    equipment: "Machine",
    description:
      "Göğüs desteği sayesinde alt sırt yorgunluğunu azaltan yüksek odaklı sırt çekişi.",
    instructions: [
      "Göğsünüzü pede yaslayın ve ayakları sağlam basın.",
      "Kürek kemiklerini sıkarak kolları geriye çekin.",
      "Yavaş negatif faz ile geri dönün.",
    ],
    isCustom: false,
  },
  {
    id: "straight-arm-pulldown",
    userId: null,
    name: "Straight-Arm Cable Pulldown",
    primaryMuscle: "Sırt",
    secondaryMuscles: ["Triceps", "Karın"],
    category: "Isolation",
    equipment: "Cable",
    description:
      "Bicepsi devre dışı bırakarak yalnızca kanat (lat) kaslarını izole eden kablo hareketi.",
    instructions: [
      "Kabloyu en üst konuma getirin ve bir adım geriye çekilin.",
      "Dirsekleri hafif kırık sabit tutarak barı kalçalara doğru yayınla indirin.",
      "Üstte kolları baş hizasına kadar kontrollü kaldırın.",
    ],
    isCustom: false,
  },

  // OMUZ (SHOULDERS)
  {
    id: "overhead-press",
    userId: null,
    name: "Barbell Overhead Press",
    primaryMuscle: "Omuz",
    secondaryMuscles: ["Triceps", "Karın"],
    category: "Compound",
    equipment: "Barbell",
    description:
      "Ayakta uygulanan temel omuz presi; ön-yan omuz, triceps ve core stabilitesini geliştirir.",
    instructions: [
      "Barı omuz genişliğinin hemen dışından tutun, önkollar dik olsun.",
      "Kalça ve karnı sıkın, çeneyi hafif geriye çekerek barı düz hat boyunca baş üstüne itin.",
      "Bar başı geçince gövdeyi hafif öne alıp tepe noktada kilitleyin.",
    ],
    isCustom: false,
  },
  {
    id: "dumbbell-shoulder-press",
    userId: null,
    name: "Seated Dumbbell Shoulder Press",
    primaryMuscle: "Omuz",
    secondaryMuscles: ["Triceps"],
    category: "Compound",
    equipment: "Dumbbell",
    description:
      "Oturarak daha stabil ve eklem dostu açıda yüksek hipertrofi sunan omuz presi.",
    instructions: [
      "Sehpa sırtlığını 75–85° dikliğe ayarlayın.",
      "Dirsekleri hafif öne (scapular plane) açıda tutarak dambılları kulak hizasından yukarı itin.",
      "Tepe noktada dambılları birbirine çarpmadan kontrollü inin.",
    ],
    isCustom: false,
  },
  {
    id: "lateral-raise",
    userId: null,
    name: "Dumbbell Lateral Raise",
    primaryMuscle: "Omuz",
    secondaryMuscles: [],
    category: "Isolation",
    equipment: "Dumbbell",
    description:
      "Omuzlara genişlik kazandıran yan deltoid (lateral deltoid) izolasyon hareketi.",
    instructions: [
      "Dambılları yanlarda tutun, gövdeyi hafif öne eğin.",
      "Dirsekleri hafif kırık tutup kolları omuz hizasına kadar yana kaldırın.",
      "Trapezleri çekmeden ağırlığı yavaşça indirin.",
    ],
    isCustom: false,
  },
  {
    id: "cable-lateral-raise",
    userId: null,
    name: "Cable Lateral Raise",
    primaryMuscle: "Omuz",
    secondaryMuscles: [],
    category: "Isolation",
    equipment: "Cable",
    description:
      "Alt noktada dahi gerilimi kaybetmeyen tek taraflı yan omuz izolasyonu.",
    instructions: [
      "Kabloyu en alt seviyeye takın ve tutamağı gövdenin önünden veya arkasından alın.",
      "Kolu yana doğru omuz seviyesine yükseltin.",
      "Başlangıçta tam gerilim hissetmek için kontrollü inin.",
    ],
    isCustom: false,
  },
  {
    id: "face-pull",
    userId: null,
    name: "Cable Face Pull",
    primaryMuscle: "Omuz",
    secondaryMuscles: ["Sırt"],
    category: "Isolation",
    equipment: "Cable",
    description:
      "Arka omuz (rear delt), dış rotatörler ve postür sağlığı için vazgeçilmez kablo çekişi.",
    instructions: [
      "Halat aparatını alın hizasına ayarlayın.",
      "Halatı yüzünüze doğru çekerken elleri dışa doğru açın (external rotation).",
      "Tepe noktada 1 saniye bekleyip kontrollü bırakın.",
    ],
    isCustom: false,
  },
  {
    id: "reverse-pec-deck",
    userId: null,
    name: "Reverse Pec Deck Machine",
    primaryMuscle: "Omuz",
    secondaryMuscles: ["Sırt"],
    category: "Isolation",
    equipment: "Machine",
    description:
      "Arka deltoid kaslarını izole etmek için stabil makine arka omuz açışı.",
    instructions: [
      "Göğsünüzü pede dayayın ve tutamakları kavrayın.",
      "Omuzları kulaklara çekmeden kolları geriye doğru açın.",
      "Arka omuzda yanmayı hissederek yavaş geri dönün.",
    ],
    isCustom: false,
  },
  {
    id: "shoulder-press-machine",
    userId: null,
    name: "Shoulder Press Machine",
    primaryMuscle: "Omuz",
    secondaryMuscles: ["Triceps"],
    category: "Compound",
    equipment: "Machine",
    description:
      "Yüksek kilolarda güvenli ilerleme sağlayan sabit yörüngeli makine omuz presi.",
    instructions: [
      "Koltuk seviyesini tutamaklar omuz hizasında olacak şekilde ayarlayın.",
      "Sırtı yaslayıp dirsekleri kilitlemeden yukarı itin.",
    ],
    isCustom: false,
  },

  // BICEPS
  {
    id: "barbell-curl",
    userId: null,
    name: "Barbell Biceps Curl",
    primaryMuscle: "Biceps",
    secondaryMuscles: ["Diğer"],
    category: "Isolation",
    equipment: "Barbell",
    description:
      "Yüksek mekanik yükleme ile biceps kütlesini artıran klasik düz veya EZ-bar curl.",
    instructions: [
      "Dirsekleri gövde yanına sabitleyin ve belden sallanmayın.",
      "Barı omuzlara doğru bükerek kaldırın, üstte bicepsi sıkın.",
      "2–3 saniyelik kontrollü iniş ile kolları tam açın.",
    ],
    isCustom: false,
  },
  {
    id: "incline-dumbbell-curl",
    userId: null,
    name: "Incline Dumbbell Curl",
    primaryMuscle: "Biceps",
    secondaryMuscles: [],
    category: "Isolation",
    equipment: "Dumbbell",
    description:
      "Bicepsin uzun başını maksimum esneme pozisyonunda çalıştıran eğimli sehpa curl'ü.",
    instructions: [
      "45–60° eğimli sehpaya sırtınızı yaslayın, kollar geriye sarkık olsun.",
      "Dirsekleri sabit tutup önkolları yukarı bükün.",
      "Alt noktada tam gerilim hissederek inin.",
    ],
    isCustom: false,
  },
  {
    id: "hammer-curl",
    userId: null,
    name: "Dumbbell Hammer Curl",
    primaryMuscle: "Biceps",
    secondaryMuscles: ["Diğer"],
    category: "Isolation",
    equipment: "Dumbbell",
    description:
      "Brachialis ve önkol (brachioradialis) kaslarını hedefleyerek kol kalınlığını artıran nötr tutuş curl.",
    instructions: [
      "Avuçlar birbirine bakacak şekilde dambılları tutun.",
      "Dirsekleri öne savurmadan omuz hizasına kaldırın.",
      "Kontrollü şekilde başlangıca dönün.",
    ],
    isCustom: false,
  },
  {
    id: "cable-curl",
    userId: null,
    name: "Cable Biceps Curl",
    primaryMuscle: "Biceps",
    secondaryMuscles: [],
    category: "Isolation",
    equipment: "Cable",
    description:
      "Hareketin en alt ve en üst noktalarında kesintisiz direnç sunan kablo curl.",
    instructions: [
      "Alt makaraya düz bar veya halat takın.",
      "Dirsekleri sabit tutarak yukarı çekin ve tepe noktada 1 saniye tutun.",
    ],
    isCustom: false,
  },
  {
    id: "preacher-curl-machine",
    userId: null,
    name: "Preacher Curl Machine",
    primaryMuscle: "Biceps",
    secondaryMuscles: [],
    category: "Isolation",
    equipment: "Machine",
    description:
      "Üst kolu pede kilitleyerek hile yapmayı engelleyen izole biceps makinesi.",
    instructions: [
      "Koltukta koltuk altınız pedin üst kenarına oturacak şekilde pozisyon alın.",
      "Tam kontrollü kaldırıp indirin.",
    ],
    isCustom: false,
  },

  // TRICEPS
  {
    id: "triceps-pushdown",
    userId: null,
    name: "Cable Triceps Rope Pushdown",
    primaryMuscle: "Triceps",
    secondaryMuscles: [],
    category: "Isolation",
    equipment: "Cable",
    description:
      "Triceps yan ve medial başlarını güçlü şekilde izole eden halat itiş hareketi.",
    instructions: [
      "Dirsekleri gövde yanına kilitleyin.",
      "Halatı aşağı iterken dip noktada iki yana hafifçe açın.",
      "Dirsek pozisyonunu bozmadan 90° üstüne kadar kontrollü kaldırın.",
    ],
    isCustom: false,
  },
  {
    id: "overhead-cable-extension",
    userId: null,
    name: "Overhead Cable Triceps Extension",
    primaryMuscle: "Triceps",
    secondaryMuscles: [],
    category: "Isolation",
    equipment: "Cable",
    description:
      "Tricepsin en büyük parçası olan uzun başını tam esneme altında çalıştıran baş üstü uzatma.",
    instructions: [
      "Kabloya sırtınızı dönün, dirsekleri baş yanına sabitleyin.",
      "Önkolları ileri-yukarı uzatarak tricepsi tam kasın.",
      "Baş arkasına derin esneme ile geri dönün.",
    ],
    isCustom: false,
  },
  {
    id: "skull-crusher",
    userId: null,
    name: "EZ-Bar / Barbell Skull Crusher",
    primaryMuscle: "Triceps",
    secondaryMuscles: [],
    category: "Isolation",
    equipment: "Barbell",
    description:
      "Düz sehpada triceps kütlesini artıran yüksek gerilimli dirsek ekstansiyon hareketi.",
    instructions: [
      "Üst kolları hafif geriye (baş yönüne ~15°) eğik tutun.",
      "Barı alnın hafif gerisine doğru kontrollü indirin.",
      "Dirsekleri sabit tutup kolları yukarı düzleyin.",
    ],
    isCustom: false,
  },
  {
    id: "close-grip-bench-press",
    userId: null,
    name: "Close-Grip Bench Press",
    primaryMuscle: "Triceps",
    secondaryMuscles: ["Göğüs", "Omuz"],
    category: "Compound",
    equipment: "Barbell",
    description:
      "Ağır kilolarla triceps gücü ve kilitleme performansı geliştiren bileşik pres.",
    instructions: [
      "Barı omuz genişliğinde tutun, dirsekleri gövdeye yakın geçirin.",
      "Göğsün alt kısmına dokundurup triceps gücüyle yukarı itin.",
    ],
    isCustom: false,
  },
  {
    id: "dumbbell-overhead-extension",
    userId: null,
    name: "Dumbbell Overhead Triceps Extension",
    primaryMuscle: "Triceps",
    secondaryMuscles: [],
    category: "Isolation",
    equipment: "Dumbbell",
    description:
      "Tek dambıl veya çift dambıl ile baş üstü triceps uzun baş çalışması.",
    instructions: [
      "Dambılı baş üstünde iki elle kavrayın.",
      "Dirsekleri dışa açmadan ense arkasına kontrollü indirin ve yukarı itin.",
    ],
    isCustom: false,
  },

  // BACAK (LEGS)
  {
    id: "barbell-squat",
    userId: null,
    name: "Barbell Back Squat",
    primaryMuscle: "Bacak",
    secondaryMuscles: ["Karın", "Sırt"],
    category: "Compound",
    equipment: "Barbell",
    description:
      "Alt vücut kuvvetinin ve hipertrofisinin kralı; quadriceps, kalça ve core kaslarını geliştirir.",
    instructions: [
      "Barı üst trapezlerin üzerine yerleştirin ve ayakları omuz genişliğinde hafif dışa dönük açın.",
      "Nefes alıp karnı kilitleyin, kalça ve dizleri eşzamanlı kırarak paralel veya altına inin.",
      "Topuk ve orta ayağı zemine iterek güçlü biçimde yukarı kalkın.",
    ],
    isCustom: false,
  },
  {
    id: "romanian-deadlift",
    userId: null,
    name: "Romanian Deadlift (RDL)",
    primaryMuscle: "Bacak",
    secondaryMuscles: ["Sırt", "Diğer"],
    category: "Compound",
    equipment: "Barbell",
    description:
      "Arka bacak (hamstring) ve kalça (glutes) kaslarını yüksek esneme altında geliştiren kalça menteşesi.",
    instructions: [
      "Dizleri çok hafif kırık sabit tutun, barı bacaklara sürtünerek aşağı indirin.",
      "Kalçayı dümdüz geriye itin; omurga nötr kalmalı.",
      "Hamstringlerde güçlü gerilim hissettiğiniz noktada kalçayı öne iterek doğrulun.",
    ],
    isCustom: false,
  },
  {
    id: "leg-press",
    userId: null,
    name: "45° Leg Press",
    primaryMuscle: "Bacak",
    secondaryMuscles: [],
    category: "Compound",
    equipment: "Machine",
    description:
      "Omurgaya eksenel yük bindirmeden yüksek ağırlıkla bacak gelişimi sağlayan makine presi.",
    instructions: [
      "Kalçayı koltuktan kaldırmadan platformu indirin.",
      "Dizleri tam kilitlemeden platformu güçlü biçimde itin.",
    ],
    isCustom: false,
  },
  {
    id: "bulgarian-split-squat",
    userId: null,
    name: "Bulgarian Split Squat",
    primaryMuscle: "Bacak",
    secondaryMuscles: ["Karın"],
    category: "Compound",
    equipment: "Dumbbell",
    description:
      "Tek bacak gücü, denge, kalça ve quadriceps gelişimi için en etkili tek taraflı hareket.",
    instructions: [
      "Arka ayağın üstünü bir sehpaya yerleştirin.",
      "Ön diz ayak parmak hizasını takip edecek şekilde dikey aşağı inin.",
      "Ön topuktan güç alarak başlangıç pozisyonuna dönün.",
    ],
    isCustom: false,
  },
  {
    id: "leg-extension",
    userId: null,
    name: "Leg Extension Machine",
    primaryMuscle: "Bacak",
    secondaryMuscles: [],
    category: "Isolation",
    equipment: "Machine",
    description:
      "Quadriceps kaslarını doğrudan izole eden ve rectus femorisi etkili çalıştıran makine hareketi.",
    instructions: [
      "Diz eklemini makine pivot noktasıyla hizalayın.",
      "Bacakları tam yukarı kaldırıp 1 saniye sıkın, yavaşça indirin.",
    ],
    isCustom: false,
  },
  {
    id: "lying-leg-curl",
    userId: null,
    name: "Leg Curl Machine",
    primaryMuscle: "Bacak",
    secondaryMuscles: [],
    category: "Isolation",
    equipment: "Machine",
    description:
      "Diz fleksiyonu yoluyla hamstring kaslarını izole eden temel arka bacak egzersizi.",
    instructions: [
      "Kalçayı sehpaya bastırarak pedi kalçaya doğru çekin.",
      "Ağırlığı kontrollü 2–3 saniyede geri bırakın.",
    ],
    isCustom: false,
  },
  {
    id: "standing-calf-raise",
    userId: null,
    name: "Calf Raise Machine",
    primaryMuscle: "Bacak",
    secondaryMuscles: [],
    category: "Isolation",
    equipment: "Machine",
    description:
      "Baldır (gastrocnemius & soleus) kasları için tam esneme ve tepe kasılması odaklı hareket.",
    instructions: [
      "Alt noktada topukları indirip 1–2 saniye esnetin (zıplamayın).",
      "Parmak uçlarına yükselip baldırı tam sıkın.",
    ],
    isCustom: false,
  },
  {
    id: "goblet-squat",
    userId: null,
    name: "Dumbbell Goblet Squat",
    primaryMuscle: "Bacak",
    secondaryMuscles: ["Karın"],
    category: "Compound",
    equipment: "Dumbbell",
    description:
      "Dik gövde pozisyonunu öğreten ve derin squat mobilitesi geliştiren ön yüklü squat.",
    instructions: [
      "Dambılı iki elle göğsün önünde tutun.",
      "Dirsekleri dizlerin iç kısmına doğru indirerek derin çökün ve kalkın.",
    ],
    isCustom: false,
  },
  {
    id: "bodyweight-lunge",
    userId: null,
    name: "Walking / Reverse Lunge",
    primaryMuscle: "Bacak",
    secondaryMuscles: ["Karın"],
    category: "Compound",
    equipment: "Bodyweight",
    description:
      "Ekipmansız veya dambılla uygulanabilen fonksiyonel adım bacak egzersizi.",
    instructions: [
      "Büyük bir adım atıp arka dizi yere yaklaştırın, ön diz 90° açıda olsun.",
      "Ön bacakla iterek başlangıç pozisyonuna dönün.",
    ],
    isCustom: false,
  },

  // KARIN (CORE / ABS)
  {
    id: "hanging-leg-raise",
    userId: null,
    name: "Hanging Leg Raise",
    primaryMuscle: "Karın",
    secondaryMuscles: ["Diğer"],
    category: "Isolation",
    equipment: "Bodyweight",
    description:
      "Alt karın kaslarını ve kalça fleksörlerini güçlü çalıştıran asılarak bacak kaldırma.",
    instructions: [
      "Barda sallanmadan asılın, pelvisi yukarı yuvarlayarak bacakları/dizleri göğse çekin.",
      "Kontrollü şekilde indirin.",
    ],
    isCustom: false,
  },
  {
    id: "cable-crunch",
    userId: null,
    name: "Kneeling Cable Crunch",
    primaryMuscle: "Karın",
    secondaryMuscles: [],
    category: "Isolation",
    equipment: "Cable",
    description:
      "Progresif ağırlık artışına imkan tanıyan en etkili yüklemeli karın egzersizi.",
    instructions: [
      "Üst makaraya halat takıp diz çökün, halatı başın iki yanında sabitleyin.",
      "Kalçayı hareket ettirmeden omurgayı öne kıvırarak dirsekleri uyluğa yaklaştırın.",
    ],
    isCustom: false,
  },
  {
    id: "plank",
    userId: null,
    name: "Forearm Plank",
    primaryMuscle: "Karın",
    secondaryMuscles: ["Omuz"],
    category: "Isolation",
    equipment: "Bodyweight",
    description:
      "Derin core stabilizasyonu ve omurga dayanıklılığı için izometrik temel hareket.",
    instructions: [
      "Önkolları omuzların altına yerleştirin, vücudu düz hat tutun.",
      "Kalça ve karnı sıkarak belin çökmesini engelleyin.",
    ],
    isCustom: false,
  },
  {
    id: "ab-wheel-rollout",
    userId: null,
    name: "Ab Crunch Machine",
    primaryMuscle: "Karın",
    secondaryMuscles: [],
    category: "Isolation",
    equipment: "Machine",
    description:
      "Sabit eksende ağırlık artırılabilen karın sıkıştırma makinesi.",
    instructions: [
      "Nefes vererek gövdeyi öne katlayın ve karın kaslarını sıkın.",
      "Kontrollü şekilde geriye açılın.",
    ],
    isCustom: false,
  },

  // DİĞER (FOREARMS / TRAPS / FULL BODY / CARDIO-STRENGTH)
  {
    id: "barbell-shrug",
    userId: null,
    name: "Barbell / Dumbbell Shrug",
    primaryMuscle: "Diğer",
    secondaryMuscles: ["Sırt"],
    category: "Isolation",
    equipment: "Barbell",
    description:
      "Üst trapez kaslarını güçlendiren ve boyun-omuz hattını dolduran omuz silkme hareketi.",
    instructions: [
      "Kolları düz tutarak omuzları kulaklara doğru dik yukarı çekin.",
      "Tepe noktada 1 saniye tutup yavaşça indirin.",
    ],
    isCustom: false,
  },
  {
    id: "farmers-walk",
    userId: null,
    name: "Farmer's Walk",
    primaryMuscle: "Diğer",
    secondaryMuscles: ["Karın", "Sırt", "Bacak"],
    category: "Compound",
    equipment: "Dumbbell",
    description:
      "Kavrama kuvveti (grip), önkol, trapez ve core dayanıklılığı için yüklü yürüyüş.",
    instructions: [
      "Ağır dambılları iki yanda tutun, göğsü dik tutup omuzları geriye sabitleyin.",
      "Kısa ve kontrollü adımlarla belirlenen mesafe/süre boyunca yürüyün.",
    ],
    isCustom: false,
  },
  {
    id: "wrist-curl",
    userId: null,
    name: "Dumbbell Wrist Curl",
    primaryMuscle: "Diğer",
    secondaryMuscles: [],
    category: "Isolation",
    equipment: "Dumbbell",
    description:
      "Önkol fleksörlerini hedefleyen ve çekiş hareketlerinde kavrama dayanıklılığı sağlayan egzersiz.",
    instructions: [
      "Önkolları dizlerinize veya sehpaya dayayın.",
      "Bilekleri kontrollü şekilde aşağı indirip yukarı bükün.",
    ],
    isCustom: false,
  },
  {
    id: "hip-thrust",
    userId: null,
    name: "Barbell Hip Thrust",
    primaryMuscle: "Bacak",
    secondaryMuscles: ["Karın"],
    category: "Compound",
    equipment: "Barbell",
    description:
      "Kalça (gluteus maximus) kuvveti ve patlayıcı güç için en yüksek aktivasyonlu egzersiz.",
    instructions: [
      "Kürek kemiklerinin altını sehpaya yaslayın, barı kalça kıvrımına ped ile koyun.",
      "Topuklardan iterek kalçayı diz-omuz düz hattına kaldırıp tepe noktada sıkın.",
    ],
    isCustom: false,
  },
  {
    "id": "bodyweight-squat",
    "userId": null,
    "name": "Bodyweight Squat",
    "primaryMuscle": "Bacak",
    "secondaryMuscles": [],
    "category": "Compound",
    "equipment": "Bodyweight",
    "description": "Diz ve kalça ekstansiyonu ile alt vücut kuvvetini geliştirir.",
    "instructions": [
      "Ayakları dengeli basın",
      "Dizleri ayak yönünde tutarak çömelin",
      "Kontrollü doğrulun"
    ],
    "isCustom": false
  },
  {
    "id": "front-squat",
    "userId": null,
    "name": "Front Squat",
    "primaryMuscle": "Bacak",
    "secondaryMuscles": [],
    "category": "Compound",
    "equipment": "Barbell",
    "description": "Diz ve kalça ekstansiyonu ile alt vücut kuvvetini geliştirir.",
    "instructions": [
      "Ayakları dengeli basın",
      "Dizleri ayak yönünde tutarak çömelin",
      "Kontrollü doğrulun"
    ],
    "isCustom": false
  },
  {
    "id": "dumbbell-squat",
    "userId": null,
    "name": "Dumbbell Squat",
    "primaryMuscle": "Bacak",
    "secondaryMuscles": [],
    "category": "Compound",
    "equipment": "Dumbbell",
    "description": "Diz ve kalça ekstansiyonu ile alt vücut kuvvetini geliştirir.",
    "instructions": [
      "Ayakları dengeli basın",
      "Dizleri ayak yönünde tutarak çömelin",
      "Kontrollü doğrulun"
    ],
    "isCustom": false
  },
  {
    "id": "hack-squat",
    "userId": null,
    "name": "Hack Squat",
    "primaryMuscle": "Bacak",
    "secondaryMuscles": [],
    "category": "Compound",
    "equipment": "Machine",
    "description": "Diz ve kalça ekstansiyonu ile alt vücut kuvvetini geliştirir.",
    "instructions": [
      "Ayakları dengeli basın",
      "Dizleri ayak yönünde tutarak çömelin",
      "Kontrollü doğrulun"
    ],
    "isCustom": false
  },
  {
    "id": "split-squat",
    "userId": null,
    "name": "Split Squat",
    "primaryMuscle": "Bacak",
    "secondaryMuscles": [],
    "category": "Compound",
    "equipment": "Bodyweight",
    "description": "Tek taraflı bacak kuvveti ve dengeyi geliştirir.",
    "instructions": [
      "Bir ayağı öne alın",
      "Gövdeyi dengede tutarak iki dizi bükün",
      "Ön ayağı zemine iterek yükselin"
    ],
    "isCustom": false
  },
  {
    "id": "barbell-split-squat",
    "userId": null,
    "name": "Barbell Split Squat",
    "primaryMuscle": "Bacak",
    "secondaryMuscles": [],
    "category": "Compound",
    "equipment": "Barbell",
    "description": "Tek taraflı bacak kuvveti ve dengeyi geliştirir.",
    "instructions": [
      "Bir ayağı öne alın",
      "Gövdeyi dengede tutarak iki dizi bükün",
      "Ön ayağı zemine iterek yükselin"
    ],
    "isCustom": false
  },
  {
    "id": "dumbbell-split-squat",
    "userId": null,
    "name": "Dumbbell Split Squat",
    "primaryMuscle": "Bacak",
    "secondaryMuscles": [],
    "category": "Compound",
    "equipment": "Dumbbell",
    "description": "Tek taraflı bacak kuvveti ve dengeyi geliştirir.",
    "instructions": [
      "Bir ayağı öne alın",
      "Gövdeyi dengede tutarak iki dizi bükün",
      "Ön ayağı zemine iterek yükselin"
    ],
    "isCustom": false
  },
  {
    "id": "good-morning",
    "userId": null,
    "name": "Good Morning",
    "primaryMuscle": "Bacak",
    "secondaryMuscles": [],
    "category": "Compound",
    "equipment": "Bodyweight",
    "description": "Kalça ve arka bacak kaslarını çalıştırır.",
    "instructions": [
      "Dizleri hafif bükün",
      "Kalçayı geriye gönderirken sırtı nötr tutun",
      "Kalçayı öne getirerek doğrulun"
    ],
    "isCustom": false
  },
  {
    "id": "barbell-good-morning",
    "userId": null,
    "name": "Barbell Good Morning",
    "primaryMuscle": "Bacak",
    "secondaryMuscles": [],
    "category": "Compound",
    "equipment": "Barbell",
    "description": "Kalça ve arka bacak kaslarını çalıştırır.",
    "instructions": [
      "Dizleri hafif bükün",
      "Kalçayı geriye gönderirken sırtı nötr tutun",
      "Kalçayı öne getirerek doğrulun"
    ],
    "isCustom": false
  },
  {
    "id": "dumbbell-romanian-deadlift",
    "userId": null,
    "name": "Dumbbell Romanian Deadlift",
    "primaryMuscle": "Bacak",
    "secondaryMuscles": [],
    "category": "Compound",
    "equipment": "Dumbbell",
    "description": "Kalça ve arka bacak kaslarını çalıştırır.",
    "instructions": [
      "Dizleri hafif bükün",
      "Kalçayı geriye gönderirken sırtı nötr tutun",
      "Kalçayı öne getirerek doğrulun"
    ],
    "isCustom": false
  },
  {
    "id": "cable-pull-through",
    "userId": null,
    "name": "Cable Pull Through",
    "primaryMuscle": "Bacak",
    "secondaryMuscles": [],
    "category": "Compound",
    "equipment": "Cable",
    "description": "Kalça ve arka bacak kaslarını çalıştırır.",
    "instructions": [
      "Dizleri hafif bükün",
      "Kalçayı geriye gönderirken sırtı nötr tutun",
      "Kalçayı öne getirerek doğrulun"
    ],
    "isCustom": false
  },
  {
    "id": "glute-bridge",
    "userId": null,
    "name": "Glute Bridge",
    "primaryMuscle": "Bacak",
    "secondaryMuscles": [],
    "category": "Compound",
    "equipment": "Bodyweight",
    "description": "Kalça ekstansiyonunu geliştirir.",
    "instructions": [
      "Sırtüstü yatıp dizleri bükün",
      "Belinizi aşırı çukurlaştırmadan kalçayı kaldırın",
      "Kontrollü indirin"
    ],
    "isCustom": false
  },
  {
    "id": "dumbbell-glute-bridge",
    "userId": null,
    "name": "Dumbbell Glute Bridge",
    "primaryMuscle": "Bacak",
    "secondaryMuscles": [],
    "category": "Compound",
    "equipment": "Dumbbell",
    "description": "Kalça ekstansiyonunu geliştirir.",
    "instructions": [
      "Sırtüstü yatıp dizleri bükün",
      "Belinizi aşırı çukurlaştırmadan kalçayı kaldırın",
      "Kontrollü indirin"
    ],
    "isCustom": false
  },
  {
    "id": "barbell-glute-bridge",
    "userId": null,
    "name": "Barbell Glute Bridge",
    "primaryMuscle": "Bacak",
    "secondaryMuscles": [],
    "category": "Compound",
    "equipment": "Barbell",
    "description": "Kalça ekstansiyonunu geliştirir.",
    "instructions": [
      "Sırtüstü yatıp dizleri bükün",
      "Belinizi aşırı çukurlaştırmadan kalçayı kaldırın",
      "Kontrollü indirin"
    ],
    "isCustom": false
  },
  {
    "id": "standing-bodyweight-calf-raise",
    "userId": null,
    "name": "Standing Bodyweight Calf Raise",
    "primaryMuscle": "Bacak",
    "secondaryMuscles": [],
    "category": "Isolation",
    "equipment": "Bodyweight",
    "description": "Baldır kaslarını çalıştırır.",
    "instructions": [
      "Ayak ön kısmına kontrollü yükselin",
      "Üstte kısa süre bekleyin",
      "Topukları yavaşça indirin"
    ],
    "isCustom": false
  },
  {
    "id": "dumbbell-calf-raise",
    "userId": null,
    "name": "Dumbbell Calf Raise",
    "primaryMuscle": "Bacak",
    "secondaryMuscles": [],
    "category": "Isolation",
    "equipment": "Dumbbell",
    "description": "Baldır kaslarını çalıştırır.",
    "instructions": [
      "Ayak ön kısmına kontrollü yükselin",
      "Üstte kısa süre bekleyin",
      "Topukları yavaşça indirin"
    ],
    "isCustom": false
  },
  {
    "id": "seated-calf-raise",
    "userId": null,
    "name": "Seated Calf Raise",
    "primaryMuscle": "Bacak",
    "secondaryMuscles": [],
    "category": "Isolation",
    "equipment": "Machine",
    "description": "Baldır kaslarını çalıştırır.",
    "instructions": [
      "Ayak ön kısmına kontrollü yükselin",
      "Üstte kısa süre bekleyin",
      "Topukları yavaşça indirin"
    ],
    "isCustom": false
  },
  {
    "id": "dumbbell-floor-press",
    "userId": null,
    "name": "Dumbbell Floor Press",
    "primaryMuscle": "Göğüs",
    "secondaryMuscles": [],
    "category": "Compound",
    "equipment": "Dumbbell",
    "description": "Göğüs ve triceps kuvvetini geliştirir.",
    "instructions": [
      "Omuzları sabitleyin",
      "Dirsekleri kontrollü bükerek yükü indirin",
      "Göğüs hizasından ileri itin"
    ],
    "isCustom": false
  },
  {
    "id": "barbell-floor-press",
    "userId": null,
    "name": "Barbell Floor Press",
    "primaryMuscle": "Göğüs",
    "secondaryMuscles": [],
    "category": "Compound",
    "equipment": "Barbell",
    "description": "Göğüs ve triceps kuvvetini geliştirir.",
    "instructions": [
      "Omuzları sabitleyin",
      "Dirsekleri kontrollü bükerek yükü indirin",
      "Göğüs hizasından ileri itin"
    ],
    "isCustom": false
  },
  {
    "id": "incline-chest-press-machine",
    "userId": null,
    "name": "Incline Chest Press Machine",
    "primaryMuscle": "Göğüs",
    "secondaryMuscles": [],
    "category": "Compound",
    "equipment": "Machine",
    "description": "Göğüs ve triceps kuvvetini geliştirir.",
    "instructions": [
      "Omuzları sabitleyin",
      "Dirsekleri kontrollü bükerek yükü indirin",
      "Göğüs hizasından ileri itin"
    ],
    "isCustom": false
  },
  {
    "id": "standing-cable-chest-press",
    "userId": null,
    "name": "Standing Cable Chest Press",
    "primaryMuscle": "Göğüs",
    "secondaryMuscles": [],
    "category": "Compound",
    "equipment": "Cable",
    "description": "Göğüs ve triceps kuvvetini geliştirir.",
    "instructions": [
      "Omuzları sabitleyin",
      "Dirsekleri kontrollü bükerek yükü indirin",
      "Göğüs hizasından ileri itin"
    ],
    "isCustom": false
  },
  {
    "id": "flat-dumbbell-fly",
    "userId": null,
    "name": "Flat Dumbbell Fly",
    "primaryMuscle": "Göğüs",
    "secondaryMuscles": [],
    "category": "Isolation",
    "equipment": "Dumbbell",
    "description": "Göğüs kaslarını yatay adduksiyonla çalıştırır.",
    "instructions": [
      "Dirsekleri hafif bükülü tutun",
      "Kolları ağrısız açıklıkta açın",
      "Göğüs önünde birleştirin"
    ],
    "isCustom": false
  },
  {
    "id": "low-to-high-cable-fly",
    "userId": null,
    "name": "Low to High Cable Fly",
    "primaryMuscle": "Göğüs",
    "secondaryMuscles": [],
    "category": "Isolation",
    "equipment": "Cable",
    "description": "Göğüs kaslarını yatay adduksiyonla çalıştırır.",
    "instructions": [
      "Dirsekleri hafif bükülü tutun",
      "Kolları ağrısız açıklıkta açın",
      "Göğüs önünde birleştirin"
    ],
    "isCustom": false
  },
  {
    "id": "high-to-low-cable-fly",
    "userId": null,
    "name": "High to Low Cable Fly",
    "primaryMuscle": "Göğüs",
    "secondaryMuscles": [],
    "category": "Isolation",
    "equipment": "Cable",
    "description": "Göğüs kaslarını yatay adduksiyonla çalıştırır.",
    "instructions": [
      "Dirsekleri hafif bükülü tutun",
      "Kolları ağrısız açıklıkta açın",
      "Göğüs önünde birleştirin"
    ],
    "isCustom": false
  },
  {
    "id": "incline-dumbbell-fly",
    "userId": null,
    "name": "Incline Dumbbell Fly",
    "primaryMuscle": "Göğüs",
    "secondaryMuscles": [],
    "category": "Isolation",
    "equipment": "Dumbbell",
    "description": "Göğüs kaslarını yatay adduksiyonla çalıştırır.",
    "instructions": [
      "Dirsekleri hafif bükülü tutun",
      "Kolları ağrısız açıklıkta açın",
      "Göğüs önünde birleştirin"
    ],
    "isCustom": false
  },
  {
    "id": "chest-supported-dumbbell-row",
    "userId": null,
    "name": "Chest Supported Dumbbell Row",
    "primaryMuscle": "Sırt",
    "secondaryMuscles": [],
    "category": "Compound",
    "equipment": "Dumbbell",
    "description": "Yatay çekiş ile sırt kaslarını geliştirir.",
    "instructions": [
      "Omurgayı nötr tutun",
      "Dirsekleri geriye çekin",
      "Yükü kontrollü bırakın"
    ],
    "isCustom": false
  },
  {
    "id": "pendlay-row",
    "userId": null,
    "name": "Pendlay Row",
    "primaryMuscle": "Sırt",
    "secondaryMuscles": [],
    "category": "Compound",
    "equipment": "Barbell",
    "description": "Yatay çekiş ile sırt kaslarını geliştirir.",
    "instructions": [
      "Omurgayı nötr tutun",
      "Dirsekleri geriye çekin",
      "Yükü kontrollü bırakın"
    ],
    "isCustom": false
  },
  {
    "id": "single-arm-cable-row",
    "userId": null,
    "name": "Single Arm Cable Row",
    "primaryMuscle": "Sırt",
    "secondaryMuscles": [],
    "category": "Compound",
    "equipment": "Cable",
    "description": "Yatay çekiş ile sırt kaslarını geliştirir.",
    "instructions": [
      "Omurgayı nötr tutun",
      "Dirsekleri geriye çekin",
      "Yükü kontrollü bırakın"
    ],
    "isCustom": false
  },
  {
    "id": "seated-row-machine",
    "userId": null,
    "name": "Seated Row Machine",
    "primaryMuscle": "Sırt",
    "secondaryMuscles": [],
    "category": "Compound",
    "equipment": "Machine",
    "description": "Yatay çekiş ile sırt kaslarını geliştirir.",
    "instructions": [
      "Omurgayı nötr tutun",
      "Dirsekleri geriye çekin",
      "Yükü kontrollü bırakın"
    ],
    "isCustom": false
  },
  {
    "id": "alternating-dumbbell-curl",
    "userId": null,
    "name": "Alternating Dumbbell Curl",
    "primaryMuscle": "Biceps",
    "secondaryMuscles": [],
    "category": "Isolation",
    "equipment": "Dumbbell",
    "description": "Dirsek fleksörlerini çalıştırır.",
    "instructions": [
      "Üst kolu sabit tutun",
      "Dirseği bükerek yükü kaldırın",
      "Kontrollü indirin"
    ],
    "isCustom": false
  },
  {
    "id": "concentration-curl",
    "userId": null,
    "name": "Concentration Curl",
    "primaryMuscle": "Biceps",
    "secondaryMuscles": [],
    "category": "Isolation",
    "equipment": "Dumbbell",
    "description": "Dirsek fleksörlerini çalıştırır.",
    "instructions": [
      "Üst kolu sabit tutun",
      "Dirseği bükerek yükü kaldırın",
      "Kontrollü indirin"
    ],
    "isCustom": false
  },
  {
    "id": "reverse-barbell-curl",
    "userId": null,
    "name": "Reverse Barbell Curl",
    "primaryMuscle": "Biceps",
    "secondaryMuscles": [],
    "category": "Isolation",
    "equipment": "Barbell",
    "description": "Dirsek fleksörlerini çalıştırır.",
    "instructions": [
      "Üst kolu sabit tutun",
      "Dirseği bükerek yükü kaldırın",
      "Kontrollü indirin"
    ],
    "isCustom": false
  },
  {
    "id": "single-arm-cable-curl",
    "userId": null,
    "name": "Single Arm Cable Curl",
    "primaryMuscle": "Biceps",
    "secondaryMuscles": [],
    "category": "Isolation",
    "equipment": "Cable",
    "description": "Dirsek fleksörlerini çalıştırır.",
    "instructions": [
      "Üst kolu sabit tutun",
      "Dirseği bükerek yükü kaldırın",
      "Kontrollü indirin"
    ],
    "isCustom": false
  },
  {
    "id": "spider-curl",
    "userId": null,
    "name": "Spider Curl",
    "primaryMuscle": "Biceps",
    "secondaryMuscles": [],
    "category": "Isolation",
    "equipment": "Dumbbell",
    "description": "Dirsek fleksörlerini çalıştırır.",
    "instructions": [
      "Üst kolu sabit tutun",
      "Dirseği bükerek yükü kaldırın",
      "Kontrollü indirin"
    ],
    "isCustom": false
  },
  {
    "id": "dumbbell-kickback",
    "userId": null,
    "name": "Dumbbell Kickback",
    "primaryMuscle": "Triceps",
    "secondaryMuscles": [],
    "category": "Isolation",
    "equipment": "Dumbbell",
    "description": "Dirsek ekstansiyonu ile triceps kasını çalıştırır.",
    "instructions": [
      "Üst kolu sabit tutun",
      "Dirseği kontrollü açın",
      "Başlangıç konumuna yavaş dönün"
    ],
    "isCustom": false
  },
  {
    "id": "single-arm-pushdown",
    "userId": null,
    "name": "Single Arm Pushdown",
    "primaryMuscle": "Triceps",
    "secondaryMuscles": [],
    "category": "Isolation",
    "equipment": "Cable",
    "description": "Dirsek ekstansiyonu ile triceps kasını çalıştırır.",
    "instructions": [
      "Üst kolu sabit tutun",
      "Dirseği kontrollü açın",
      "Başlangıç konumuna yavaş dönün"
    ],
    "isCustom": false
  },
  {
    "id": "straight-bar-pushdown",
    "userId": null,
    "name": "Straight Bar Pushdown",
    "primaryMuscle": "Triceps",
    "secondaryMuscles": [],
    "category": "Isolation",
    "equipment": "Cable",
    "description": "Dirsek ekstansiyonu ile triceps kasını çalıştırır.",
    "instructions": [
      "Üst kolu sabit tutun",
      "Dirseği kontrollü açın",
      "Başlangıç konumuna yavaş dönün"
    ],
    "isCustom": false
  },
  {
    "id": "triceps-extension-machine",
    "userId": null,
    "name": "Triceps Extension Machine",
    "primaryMuscle": "Triceps",
    "secondaryMuscles": [],
    "category": "Isolation",
    "equipment": "Machine",
    "description": "Dirsek ekstansiyonu ile triceps kasını çalıştırır.",
    "instructions": [
      "Üst kolu sabit tutun",
      "Dirseği kontrollü açın",
      "Başlangıç konumuna yavaş dönün"
    ],
    "isCustom": false
  },
  {
    "id": "dumbbell-front-raise",
    "userId": null,
    "name": "Dumbbell Front Raise",
    "primaryMuscle": "Omuz",
    "secondaryMuscles": [],
    "category": "Isolation",
    "equipment": "Dumbbell",
    "description": "Omuz kaslarını kontrollü kaldırışla çalıştırır.",
    "instructions": [
      "Gövdeyi sabit tutun",
      "Kolları ağrısız hareket açıklığında kaldırın",
      "Yavaşça indirin"
    ],
    "isCustom": false
  },
  {
    "id": "cable-front-raise",
    "userId": null,
    "name": "Cable Front Raise",
    "primaryMuscle": "Omuz",
    "secondaryMuscles": [],
    "category": "Isolation",
    "equipment": "Cable",
    "description": "Omuz kaslarını kontrollü kaldırışla çalıştırır.",
    "instructions": [
      "Gövdeyi sabit tutun",
      "Kolları ağrısız hareket açıklığında kaldırın",
      "Yavaşça indirin"
    ],
    "isCustom": false
  },
  {
    "id": "lateral-raise-machine",
    "userId": null,
    "name": "Lateral Raise Machine",
    "primaryMuscle": "Omuz",
    "secondaryMuscles": [],
    "category": "Isolation",
    "equipment": "Machine",
    "description": "Omuz kaslarını kontrollü kaldırışla çalıştırır.",
    "instructions": [
      "Gövdeyi sabit tutun",
      "Kolları ağrısız hareket açıklığında kaldırın",
      "Yavaşça indirin"
    ],
    "isCustom": false
  },
  {
    "id": "bent-over-reverse-fly",
    "userId": null,
    "name": "Bent Over Reverse Fly",
    "primaryMuscle": "Omuz",
    "secondaryMuscles": [],
    "category": "Isolation",
    "equipment": "Dumbbell",
    "description": "Omuz kaslarını kontrollü kaldırışla çalıştırır.",
    "instructions": [
      "Gövdeyi sabit tutun",
      "Kolları ağrısız hareket açıklığında kaldırın",
      "Yavaşça indirin"
    ],
    "isCustom": false
  },
  {
    "id": "cable-reverse-fly",
    "userId": null,
    "name": "Cable Reverse Fly",
    "primaryMuscle": "Omuz",
    "secondaryMuscles": [],
    "category": "Isolation",
    "equipment": "Cable",
    "description": "Omuz kaslarını kontrollü kaldırışla çalıştırır.",
    "instructions": [
      "Gövdeyi sabit tutun",
      "Kolları ağrısız hareket açıklığında kaldırın",
      "Yavaşça indirin"
    ],
    "isCustom": false
  },
  {
    "id": "incline-push-up",
    "userId": null,
    "name": "Incline Push-Up",
    "primaryMuscle": "Göğüs",
    "secondaryMuscles": [],
    "category": "Compound",
    "equipment": "Bodyweight",
    "description": "Incline Push-Up hareketi göğüs bölgesinin kuvvet ve kontrolünü geliştirmeye yardımcı olur.",
    "instructions": [
      "Elleri sağlam yüksek bir yüzeye koyun",
      "Gövdeyi düz tutup göğsü yüzeye yaklaştırın",
      "Yüzeyi iterek yükselin"
    ],
    "isCustom": false
  },
  {
    "id": "knee-push-up",
    "userId": null,
    "name": "Knee Push-Up",
    "primaryMuscle": "Göğüs",
    "secondaryMuscles": [],
    "category": "Compound",
    "equipment": "Bodyweight",
    "description": "Knee Push-Up hareketi göğüs bölgesinin kuvvet ve kontrolünü geliştirmeye yardımcı olur.",
    "instructions": [
      "Dizleri yere koyun",
      "Omuzdan dize düz hat oluşturun",
      "Göğsü indirip itin"
    ],
    "isCustom": false
  },
  {
    "id": "diamond-push-up",
    "userId": null,
    "name": "Diamond Push-Up",
    "primaryMuscle": "Triceps",
    "secondaryMuscles": [],
    "category": "Compound",
    "equipment": "Bodyweight",
    "description": "Diamond Push-Up hareketi triceps bölgesinin kuvvet ve kontrolünü geliştirmeye yardımcı olur.",
    "instructions": [
      "Elleri göğüs altında yakın yerleştirin",
      "Dirsekleri kontrollü bükün",
      "Yeri iterek yükselin"
    ],
    "isCustom": false
  },
  {
    "id": "pike-push-up",
    "userId": null,
    "name": "Pike Push-Up",
    "primaryMuscle": "Omuz",
    "secondaryMuscles": [],
    "category": "Compound",
    "equipment": "Bodyweight",
    "description": "Pike Push-Up hareketi omuz bölgesinin kuvvet ve kontrolünü geliştirmeye yardımcı olur.",
    "instructions": [
      "Kalçayı yukarı kaldırın",
      "Başı ellerin arasına doğru indirin",
      "Yeri iterek yükselin"
    ],
    "isCustom": false
  },
  {
    "id": "reverse-snow-angel",
    "userId": null,
    "name": "Reverse Snow Angel",
    "primaryMuscle": "Sırt",
    "secondaryMuscles": [],
    "category": "Isolation",
    "equipment": "Bodyweight",
    "description": "Reverse Snow Angel hareketi sırt bölgesinin kuvvet ve kontrolünü geliştirmeye yardımcı olur.",
    "instructions": [
      "Yüzüstü yatın",
      "Kolları yerden hafif kaldırıp yanlardan baş yönüne süpürün",
      "Belinizi zorlamadan geri dönün"
    ],
    "isCustom": false
  },
  {
    "id": "prone-y-raise",
    "userId": null,
    "name": "Prone Y Raise",
    "primaryMuscle": "Sırt",
    "secondaryMuscles": [],
    "category": "Isolation",
    "equipment": "Bodyweight",
    "description": "Prone Y Raise hareketi sırt bölgesinin kuvvet ve kontrolünü geliştirmeye yardımcı olur.",
    "instructions": [
      "Yüzüstü yatın",
      "Kolları Y şeklinde uzatın",
      "Omuzları kulaklara çekmeden kaldırıp indirin"
    ],
    "isCustom": false
  },
  {
    "id": "bird-dog",
    "userId": null,
    "name": "Bird Dog",
    "primaryMuscle": "Karın",
    "secondaryMuscles": [],
    "category": "Compound",
    "equipment": "Bodyweight",
    "description": "Bird Dog hareketi karın bölgesinin kuvvet ve kontrolünü geliştirmeye yardımcı olur.",
    "instructions": [
      "Dört ayak pozisyonu alın",
      "Karşı kol ve bacağı uzatın",
      "Kalçayı döndürmeden geri dönün"
    ],
    "isCustom": false
  },
  {
    "id": "dead-bug",
    "userId": null,
    "name": "Dead Bug",
    "primaryMuscle": "Karın",
    "secondaryMuscles": [],
    "category": "Compound",
    "equipment": "Bodyweight",
    "description": "Dead Bug hareketi karın bölgesinin kuvvet ve kontrolünü geliştirmeye yardımcı olur.",
    "instructions": [
      "Sırtüstü yatıp dizleri kaldırın",
      "Karşı kol ve bacağı uzatın",
      "Belin konumunu koruyarak geri dönün"
    ],
    "isCustom": false
  },
  {
    "id": "side-plank",
    "userId": null,
    "name": "Side Plank",
    "primaryMuscle": "Karın",
    "secondaryMuscles": [],
    "category": "Isolation",
    "equipment": "Bodyweight",
    "description": "Side Plank hareketi karın bölgesinin kuvvet ve kontrolünü geliştirmeye yardımcı olur.",
    "instructions": [
      "Dirseği omuz altına yerleştirin",
      "Kalçayı kaldırın",
      "Gövdeyi düz tutun"
    ],
    "isCustom": false
  },
  {
    "id": "reverse-crunch",
    "userId": null,
    "name": "Reverse Crunch",
    "primaryMuscle": "Karın",
    "secondaryMuscles": [],
    "category": "Isolation",
    "equipment": "Bodyweight",
    "description": "Reverse Crunch hareketi karın bölgesinin kuvvet ve kontrolünü geliştirmeye yardımcı olur.",
    "instructions": [
      "Sırtüstü yatıp dizleri bükün",
      "Kalçayı hafifçe yerden kaldırın",
      "İvme kullanmadan indirin"
    ],
    "isCustom": false
  },
  {
    "id": "wall-sit",
    "userId": null,
    "name": "Wall Sit",
    "primaryMuscle": "Bacak",
    "secondaryMuscles": [],
    "category": "Isolation",
    "equipment": "Bodyweight",
    "description": "Wall Sit hareketi bacak bölgesinin kuvvet ve kontrolünü geliştirmeye yardımcı olur.",
    "instructions": [
      "Sırtı duvara yaslayın",
      "Rahat bir diz açısına inin",
      "Ayakları sabit tutarak bekleyin"
    ],
    "isCustom": false
  },
  {
    "id": "single-leg-glute-bridge",
    "userId": null,
    "name": "Single Leg Glute Bridge",
    "primaryMuscle": "Bacak",
    "secondaryMuscles": [],
    "category": "Compound",
    "equipment": "Bodyweight",
    "description": "Single Leg Glute Bridge hareketi bacak bölgesinin kuvvet ve kontrolünü geliştirmeye yardımcı olur.",
    "instructions": [
      "Sırtüstü yatıp bir ayağı kaldırın",
      "Diğer ayakla kalçayı yükseltin",
      "Kalçayı döndürmeden indirin"
    ],
    "isCustom": false
  },
  {
    "id": "step-up",
    "userId": null,
    "name": "Step Up",
    "primaryMuscle": "Bacak",
    "secondaryMuscles": [],
    "category": "Compound",
    "equipment": "Bodyweight",
    "description": "Step Up hareketi bacak bölgesinin kuvvet ve kontrolünü geliştirmeye yardımcı olur.",
    "instructions": [
      "Sağlam alçak bir basamağa bir ayağı koyun",
      "Öndeki bacakla yükselin",
      "Kontrollü inin"
    ],
    "isCustom": false
  },
  {
    "id": "mountain-climber",
    "userId": null,
    "name": "Mountain Climber",
    "primaryMuscle": "Karın",
    "secondaryMuscles": [],
    "category": "Compound",
    "equipment": "Bodyweight",
    "description": "Mountain Climber hareketi karın bölgesinin kuvvet ve kontrolünü geliştirmeye yardımcı olur.",
    "instructions": [
      "Yüksek plank pozisyonu alın",
      "Dizleri sırayla göğse yaklaştırın",
      "Kalçayı dengede tutun"
    ],
    "isCustom": false
  },
  {
    "id": "jumping-jack",
    "userId": null,
    "name": "Jumping Jack",
    "primaryMuscle": "Diğer",
    "secondaryMuscles": [],
    "category": "Compound",
    "equipment": "Bodyweight",
    "description": "Jumping Jack hareketi diğer bölgesinin kuvvet ve kontrolünü geliştirmeye yardımcı olur.",
    "instructions": [
      "Ayakları yana açarken kolları kaldırın",
      "Yumuşak iniş yapın",
      "Başlangıca dönün"
    ],
    "isCustom": false
  },
  {
    "id": "march-in-place",
    "userId": null,
    "name": "March in Place",
    "primaryMuscle": "Diğer",
    "secondaryMuscles": [],
    "category": "Compound",
    "equipment": "Bodyweight",
    "description": "March in Place hareketi diğer bölgesinin kuvvet ve kontrolünü geliştirmeye yardımcı olur.",
    "instructions": [
      "Dik durun",
      "Dizleri sırayla rahat yüksekliğe kaldırın",
      "Düzenli nefesle devam edin"
    ],
    "isCustom": false
  },
  {
    "id": "chin-up",
    "userId": null,
    "name": "Chin Up",
    "primaryMuscle": "Sırt",
    "secondaryMuscles": [],
    "category": "Compound",
    "equipment": "Bodyweight",
    "description": "Chin Up hareketi sırt bölgesinin kuvvet ve kontrolünü geliştirmeye yardımcı olur.",
    "instructions": [
      "Barı avuçlar size bakacak şekilde tutun",
      "Dirsekleri aşağı çekerek yükselin",
      "Kontrollü inin"
    ],
    "isCustom": false
  },
];
