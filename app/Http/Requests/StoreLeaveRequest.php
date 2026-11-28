<?php

declare(strict_types=1);

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;

class StoreLeaveRequest extends FormRequest
{
    public function authorize(): bool
    {
        return $this->user() !== null && $this->user()->employee !== null;
    }

    public function rules(): array
    {
        return [
            'leave_type_id' => ['required', 'exists:leave_types,id'],
            'start_date' => ['required', 'date', 'after_or_equal:today'],
            'end_date' => ['required', 'date', 'after_or_equal:start_date'],
            'reason' => ['required', 'string', 'min:5', 'max:1000'],
            'attachment' => ['nullable', 'file', 'mimes:pdf,jpg,jpeg,png', 'max:5120'], // max 5MB
        ];
    }

    public function messages(): array
    {
        return [
            'leave_type_id.required' => 'Pilih jenis cuti / izin yang diajukan.',
            'leave_type_id.exists' => 'Jenis cuti yang dipilih tidak valid.',
            'start_date.required' => 'Tanggal mulai cuti wajib diisi.',
            'start_date.after_or_equal' => 'Tanggal mulai cuti tidak boleh di masa lampau.',
            'end_date.required' => 'Tanggal selesai cuti wajib diisi.',
            'end_date.after_or_equal' => 'Tanggal selesai cuti tidak boleh sebelum tanggal mulai.',
            'reason.required' => 'Alasan pengajuan cuti wajib dijelaskan.',
            'reason.min' => 'Alasan pengajuan minimal 5 karakter.',
            'attachment.mimes' => 'Format berkas lampiran harus berupa PDF, JPG, atau PNG.',
            'attachment.max' => 'Ukuran berkas lampiran maksimal 5MB.',
        ];
    }
}
