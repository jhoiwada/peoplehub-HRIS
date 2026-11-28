<?php

declare(strict_types=1);

namespace App\Domain\Employee\Enums;

enum FamilyRelationship: string
{
    case SPOUSE = 'spouse';
    case CHILD = 'child';
    case PARENT = 'parent';
    case SIBLING = 'sibling';
}
