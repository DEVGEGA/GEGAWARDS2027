<?php

// Flag rule: more than this many different voters from one address within the window.
return [
    'flag_voters_per_ip' => (int) env('VOTE_FLAG_VOTERS', 30),
    'flag_window_minutes' => (int) env('VOTE_FLAG_MINUTES', 10),
];
