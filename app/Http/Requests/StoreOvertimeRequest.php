<?php

declare(strict_types=1);

namespace App\Http\Requests;

use App\Domain\Overtime\Enums\OvertimeCompensationType;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class StoreOvertimeRequest extends FormRequest
{
    public function authorize(): bool
    {
        return $this->user() !== null && $this->user()->employee !== null;
    }

    public function rules(): array
    {
        return [
            'date' => ['required', 'date'],
            'start_time' => ['required', 'date_format:H:i'],
            'end_time' => ['required', 'date_format:H:i', 'after:start_time'],
            'reason' => ['required', 'string', 'min:5', 'max:1000'],
            'compensation_type' => ['required', Rule::enum(OvertimeCompensationType::class)],
            'is_holiday' => ['nullable', 'boolean'],
        ];
    }

    public function messages(): array
    {
        return [
            'date.required' => 'Tanggal pelaksanaan lembur wajib diisi.',
            'start_time.required' => 'Jam mulai lembur wajib diisi.',
            'start_time.date_format' => 'Format jam mulai harus JJ:MM (contoh: 18:00).',
            'end_time.required' => 'Jam selesai lembur wajib diisi.',
            'end_time.date_format' => 'Format jam selesai harus JJ:MM (contoh: 21:00).',
            'end_time.after' => 'Jam selesai lembur harus setelah jam mulai.',
            'reason.required' => 'Alasan dan uraian tugas lembur wajib diisi.',
            'reason.min' => 'Uraian tugas lembur minimal 5 karakter.',
            'compensation_type.required' => 'Pilih jenis kompensasi lembur.',
        ];
    }
}
