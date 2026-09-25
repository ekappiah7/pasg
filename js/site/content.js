// ===================================================
//  content.js  -  EDIT THIS FILE TO UPDATE THE WEBSITE
//  Everything visitors read on the homepage lives here.
//  Search for "CONFIRM" to find details that still need
//  checking before the site goes live.
// ===================================================

window.SITE = {

  church: {
    name:      'Praise Sanctuary',
    fullName:  'Assemblies of God Praise Sanctuary',
    tagline:   'A home for every generation',
    address:   'Praise Sanctuary Road, Israel, Kwamo, Ghana',
    mapQuery:  'Assemblies of God Praise Sanctuary, Kwamo, Ghana',
    phone:     '0546452288',            // CONFIRM: church phone for calls
    whatsapp:  '',                      // CONFIRM: WhatsApp number in 233XXXXXXXXX form; the chat button stays hidden while empty
    email:     '',                      // CONFIRM: church email; hidden while empty
    liveUrl:   '',                      // CONFIRM: YouTube or Facebook live page; the "Watch live" button stays hidden while empty
  },

  social: {                              // CONFIRM: leave any empty to hide its icon
    youtube:   '',
    facebook:  '',
    instagram: '',
    tiktok:    '',
  },

  // Photos: drop files into assets/images/ and put the file names here.
  // Any slot left empty shows the church's maroon and gold artwork instead.
  images: {
    hero:  '',                           // e.g. 'assets/images/hero.jpg' (wide worship photo)
    about: '',                           // e.g. 'assets/images/congregation.jpg'
  },

  hero: {
    eyebrow:  'Welcome home',
    title:    'Where every generation worships together',
    subtitle: 'Young and old, new and familiar. Come as you are and meet a living God with a family that will walk with you.',
  },

  // day: 0 = Sunday ... 6 = Saturday. Times are 24 hour, Ghana time (GMT).
  services: [                            // CONFIRM: days come from the sermon types in the management system; times are placeholders
    { name: 'Sunday Worship Service', day: 0, start: '08:30', end: '11:30', note: 'Praise, worship, the Word and children\'s church' },
    { name: 'Midweek Bible Study',    day: 3, start: '18:30', end: '20:00', note: 'Go deeper in Scripture together' },
    { name: 'Friday Prayer Meeting',  day: 5, start: '18:30', end: '20:30', note: 'An evening of prayer and intercession' },
  ],

  about: {
    title: 'A Spirit-filled family in Kwamo',
    paragraphs: [
      'Praise Sanctuary is an Assemblies of God church in Kwamo. We are a family of believers from every age group, gathered around the Word of God, joyful worship and the power of the Holy Spirit.',
      'Our grandparents pray with our teenagers. Our choir sings alongside our youth band. We believe the church is strongest when every generation serves side by side, and there is a place here for you.',
    ],
    stats: [                             // CONFIRM: replace with real numbers or remove
      { value: '12',   label: 'Ministries' },
      { value: '3',    label: 'Weekly gatherings' },
      { value: 'All',  label: 'Ages welcome' },
    ],
  },

  leaders: [                             // CONFIRM: real names, roles and photos
    { name: 'Senior Pastor Name',  role: 'Senior Pastor',    photo: '' },
    { name: 'Associate Pastor Name', role: 'Associate Pastor', photo: '' },
    { name: 'Youth Pastor Name',   role: 'Youth Pastor',     photo: '' },
  ],

  // Core Assemblies of God beliefs (summarised from the AG Fundamental Truths)
  beliefs: [
    { title: 'The Bible',        text: 'The Scriptures are inspired by God and are our final authority for faith and life.' },
    { title: 'One True God',     text: 'One God, eternally existing as Father, Son and Holy Spirit.' },
    { title: 'Salvation',        text: 'Salvation is received through repentance and faith in the Lord Jesus Christ.' },
    { title: 'The Holy Spirit',  text: 'Every believer can be baptised in the Holy Spirit and empowered for life and witness.' },
    { title: 'Divine Healing',   text: 'Healing is provided for in Christ\'s atonement and is the privilege of all believers.' },
    { title: 'Christ\'s Return', text: 'Jesus is coming again, and we live with hope and purpose until He does.' },
  ],

  // The 12 departments from the management system
  ministries: [
    { name: 'Youth Ministry',          icon: 'spark',   text: 'Bold faith, real friendships and a generation on fire for God.', highlight: true },
    { name: 'Children\'s Ministry',    icon: 'child',   text: 'Safe, fun and Bible-rich care for our youngest members.' },
    { name: 'Women\'s Fellowship',     icon: 'heart',   text: 'Women of every age growing in grace and serving together.' },
    { name: 'Men\'s Fellowship',       icon: 'shield',  text: 'Men standing firm in faith, family and leadership.' },
    { name: 'Choir and Music',         icon: 'music',   text: 'From hymns to contemporary worship, lifting His name in song.' },
    { name: 'Prayer Ministry',         icon: 'hands',   text: 'Standing in the gap for the church, the community and the nation.' },
    { name: 'Evangelism Team',         icon: 'globe',   text: 'Taking the good news to Kwamo and beyond.' },
    { name: 'Media and Technical',     icon: 'camera',  text: 'Sound, screens, streaming and storytelling.' },
    { name: 'Pastoral Care',           icon: 'care',    text: 'Visitation, counselling and walking with people through every season.' },
    { name: 'Ushering',                icon: 'door',    text: 'The warm welcome at the door and order in the house.' },
    { name: 'Finance Committee',       icon: 'ledger',  text: 'Faithful, transparent stewardship of God\'s resources.' },
    { name: 'Facility Management',     icon: 'home',    text: 'Keeping God\'s house clean, safe and ready.' },
  ],

  // Shown when the management system has no public sermons yet.
  // videoUrl can be any YouTube link.
  sermons: [],

  // Shown when the management system has no upcoming public events.
  // Dates as 'YYYY-MM-DDTHH:MM' (Ghana time).
  events: [],

  give: {
    intro: 'Your tithes and offerings keep the ministry moving: outreach, youth programmes, care for the needy and the upkeep of God\'s house. Thank you for giving cheerfully.',
    momo: {
      number:  '0546452288',
      name:    'Assemblies of God Praise Sanctuary',
      steps:   ['Dial *170#', 'Choose Transfer Money, then MoMo User', 'Enter 0546452288', 'Add a reference such as "Tithe" or "Offering" with your name'],
    },
    bank: {                              // CONFIRM: add real account details, or leave accountNumber empty to hide this card
      bankName:      '',
      accountName:   'Assemblies of God Praise Sanctuary',
      accountNumber: '',
      branch:        '',
    },
    verse: { text: 'Each of you should give what you have decided in your heart to give, not reluctantly or under compulsion, for God loves a cheerful giver.', ref: '2 Corinthians 9:7' },
  },

  // "Plan your visit" questions
  faq: [                                 // CONFIRM: adjust to how your services actually run
    { q: 'What should I wear?',            a: 'Come as you are. You will see everything from traditional kente and Sunday best to jeans and trainers.' },
    { q: 'What happens during a service?', a: 'Expect lively praise, heartfelt worship, prayer, a Bible-based message and time to greet one another. Sunday service lasts about three hours.' },
    { q: 'Is there something for my children?', a: 'Yes. Children\'s church runs during the Sunday service with trusted, trained teachers.' },
    { q: 'I am new. Who do I talk to?',    a: 'Our ushers will welcome you at the door and help you find a seat. After service, stay behind and meet the pastors.' },
    { q: 'How can I get involved?',        a: 'Every member is invited to join a ministry. Talk to any department leader, or send us a message and we will connect you.' },
  ],

  verses: [
    { text: 'I was glad when they said unto me, Let us go into the house of the Lord.', ref: 'Psalm 122:1' },
    { text: 'One generation shall praise thy works to another, and shall declare thy mighty acts.', ref: 'Psalm 145:4' },
    { text: 'For where two or three gather in my name, there am I with them.', ref: 'Matthew 18:20' },
    { text: 'Let no one despise you for your youth, but set the believers an example in speech, in conduct, in love, in faith, in purity.', ref: '1 Timothy 4:12' },
    { text: 'Even to your old age and gray hairs I am he, I am he who will sustain you.', ref: 'Isaiah 46:4' },
    { text: 'Come to me, all you who are weary and burdened, and I will give you rest.', ref: 'Matthew 11:28' },
    { text: 'The joy of the Lord is your strength.', ref: 'Nehemiah 8:10' },
  ],
};
