<?php

declare(strict_types=1);

namespace App\Http\Requests;

use App\Domain\Attendance\Enums\CorrectionType;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class StoreAttendanceCorrectionRequest extends FormRequest
{
    public function authorize(): bool
    {
        return $this->user()?->employee !== null;
    }

    public function rules(): array
    {
        return [
            'date' => ['required', 'date', 'before_or_equal:today'],
            'correction_type' => ['required', Rule::enum(CorrectionType::class)],
            'requested_clock_in_at' => [
                'nullable',
                Rule::requiredIf(fn () => in_array($this->input('correction_type'), ['clock_in', 'both'])),
                'date_format:H:i',
            ],
            'requested_clock_out_at' => [
                'nullable',
                Rule::requiredIf(fn () => in_array($this->input('correction_type'), ['clock_out', 'both'])),
                'date_format:H:i',
            ],
            'reason' => ['required', 'string', 'min:5', 'max:1000'],
            'attachment' => ['nullable', 'file', 'mimes:jpg,jpeg,png,pdf', 'max:5120'],
        ];
    }

    public function messages(): array
    {
        return [
            'date.required' => 'Tanggal absensi yang ingin dikoreksi wajib diisi.',
            'date.before_or_equal' => 'Tanggal koreksi tidak boleh melebihi hari ini.',
            'correction_type.required' => 'Jenis koreksi wajib dipilih.',
            'requested_clock_in_at.required' => 'Jam masuk yang diajukan wajib diisi.',
            'requested_clock_in_at.date_format' => 'Format jam masuk harus HH:MM (contoh: 08:30).',
            'requested_clock_out_at.required' => 'Jam pulang yang diajukan wajib diisi.',
            'requested_clock_out_at.date_format' => 'Format jam pulang harus HH:MM (contoh: 17:30).',
            'reason.required' => 'Alasan koreksi wajib diisi.',
            'reason.min' => 'Alasan koreksi minimal 5 karakter.',
            'attachment.max' => 'Ukuran berkas lampiran maksimal 5MB.',
        ];
    }
}
