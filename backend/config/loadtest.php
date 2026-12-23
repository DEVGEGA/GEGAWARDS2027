<?php

// Set LOAD_TEST_CODE (six digits) on staging only, and remove it after testing.
return ['code' => env('LOAD_TEST_CODE')];
