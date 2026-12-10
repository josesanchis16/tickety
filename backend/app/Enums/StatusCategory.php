<?php

namespace App\Enums;

/** What a status means, whatever it is called, so reports stay comparable. */
enum StatusCategory: string
{
    case Todo = 'todo';
    case InProgress = 'in_progress';
    case Done = 'done';
}
