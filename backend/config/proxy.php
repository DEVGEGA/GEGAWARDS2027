<?php

return [
    // Shared with the Cloudflare Worker. Empty means the forwarded address is ignored.
    'secret' => env('PROXY_SECRET'),
];
