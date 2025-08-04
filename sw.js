// TwigOS Service Worker - Chihuahua-powered caching! 🐕
const CACHE_NAME = 'twigos-v1.0.0';
const CACHE_URLS = [
    '/',
    '/index.html',
    '/styles.css',
    '/twigos.js',
    '/constants.js',
    '/utils.js',
    '/manifest.json',
    '/photos/mouse_cursor.png',
    // Cache some chihuahua photos for offline viewing
    '/photos/twig_pics/IMG_4624.PNG',
    '/photos/twig_pics/IMG_4625.PNG',
    '/photos/twig_pics/IMG_4626.PNG',
    '/photos/twig_pics/IMG_4627.PNG',
    '/photos/twig_pics/IMG_4628.PNG'
];

// Install event - cache resources
self.addEventListener('install', (event) => {
    console.log('🐕 TwigOS Service Worker installing...');
    
    event.waitUntil(
        caches.open(CACHE_NAME)
            .then((cache) => {
                console.log('🐕 Caching TwigOS resources for offline use! Tiny paws preparing...');
                return cache.addAll(CACHE_URLS);
            })
            .then(() => {
                console.log('🐕 TwigOS cached successfully! Woof!');
                self.skipWaiting(); // Activate immediately
            })
            .catch((error) => {
                console.error('🐕 Cache failed! Tiny paws confused:', error);
            })
    );
});

// Activate event - clean up old caches
self.addEventListener('activate', (event) => {
    console.log('🐕 TwigOS Service Worker activating...');
    
    event.waitUntil(
        caches.keys()
            .then((cacheNames) => {
                return Promise.all(
                    cacheNames.map((cacheName) => {
                        if (cacheName !== CACHE_NAME) {
                            console.log('🐕 Deleting old cache:', cacheName);
                            return caches.delete(cacheName);
                        }
                    })
                );
            })
            .then(() => {
                console.log('🐕 TwigOS Service Worker activated! Chihuahua power online!');
                self.clients.claim(); // Take control immediately
            })
    );
});

// Fetch event - serve from cache when offline
self.addEventListener('fetch', (event) => {
    // Only handle GET requests
    if (event.request.method !== 'GET') {
        return;
    }
    
    event.respondWith(
        caches.match(event.request)
            .then((cachedResponse) => {
                if (cachedResponse) {
                    // Return cached version
                    return cachedResponse;
                }
                
                // Try to fetch from network
                return fetch(event.request)
                    .then((response) => {
                        // Don't cache non-successful responses
                        if (!response || response.status !== 200 || response.type !== 'basic') {
                            return response;
                        }
                        
                        // Clone response for caching
                        const responseToCache = response.clone();
                        
                        caches.open(CACHE_NAME)
                            .then((cache) => {
                                cache.put(event.request, responseToCache);
                            });
                        
                        return response;
                    })
                    .catch(() => {
                        // Network failed, check if we have a cached fallback
                        if (event.request.destination === 'document') {
                            return caches.match('/');
                        }
                        
                        // For images, could return a default chihuahua image
                        if (event.request.destination === 'image') {
                            return caches.match('/photos/mouse_cursor.png');
                        }
                        
                        // Let it fail for other resources
                        return new Response('Tiny paws cannot fetch this resource offline 🐕', {
                            status: 503,
                            statusText: 'Service Unavailable'
                        });
                    });
            })
    );
});

// Background sync for future features
self.addEventListener('sync', (event) => {
    if (event.tag === 'background-sync') {
        console.log('🐕 Background sync triggered! Tiny paws working...');
        // Could sync chihuahua game progress, notes, etc.
    }
});

// Push notifications for chihuahua reminders
self.addEventListener('push', (event) => {
    const options = {
        body: 'Your virtual chihuahua misses you! Come back and play! 🐕',
        icon: '/photos/mouse_cursor.png',
        badge: '/photos/mouse_cursor.png',
        vibrate: [100, 50, 100],
        data: {
            dateOfArrival: Date.now(),
            primaryKey: 1
        },
        actions: [
            {
                action: 'explore',
                title: 'Open TwigOS',
                icon: '/photos/mouse_cursor.png'
            },
            {
                action: 'close',
                title: 'Later',
                icon: '/photos/mouse_cursor.png'
            }
        ]
    };

    event.waitUntil(
        self.registration.showNotification('TwigOS - Chihuahua Call! 🐕', options)
    );
});

// Handle notification clicks
self.addEventListener('notificationclick', (event) => {
    event.notification.close();

    if (event.action === 'explore') {
        // Open TwigOS
        event.waitUntil(
            clients.openWindow('/')
        );
    }
    // 'close' action just closes the notification
});

console.log('🐕 TwigOS Service Worker loaded! Tiny paws ready for caching! 🐾');