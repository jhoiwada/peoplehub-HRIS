<?php

declare(strict_types=1);

namespace App\Http\Requests;

use App\Domain\EmploymentLetter\Enums\LetterType;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rules\Enum;

class StoreEmploymentLetterRequest extends FormRequest
{
    public function authorize(): bool
    {
        return $this->user() !== null && $this->user()->employee !== null;
    }

    public function rules(): array
    {
        return [
            'letter_type' => ['required', new Enum(LetterType::class)],
            'purpose' => ['required', 'string', 'min:3', 'max:255'],
            'notes' => ['nullable', 'string', 'max:1000'],
        ];
    }

    public function messages(): array
    {
        return [
            'letter_type.required' => 'Jenis surat keterangan wajib dipilih.',
            'purpose.required' => 'Tujuan / keperluan surat wajib diisi.',
            'purpose.min' => 'Tujuan / keperluan surat minimal 3 karakter.',
            'purpose.max' => 'Tujuan / keperluan surat maksimal 255 karakter.',
            'notes.max' => 'Catatan tambahan maksimal 1000 karakter.',
        ];
    }
}
