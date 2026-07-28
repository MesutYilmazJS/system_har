/**
 * HarParser
 * Asynchronously reads and validates DevTools HAR (HTTP Archive) JSON files.
 */
class HarParser {
    /**
     * Reads a File object asynchronously using FileReader and parses as JSON HAR data.
     * @param {File} file 
     * @returns {Promise<Object>} Resolved with the validated HAR object
     */
    async parseFile(file) {
        if (!file) {
            throw new Error("Lütfen geçerli bir dosya seçin.");
        }

        const fileName = file.name || '';
        const fileExtension = fileName.split('.').pop().toLowerCase();
        if (fileExtension !== 'har' && fileExtension !== 'json') {
            throw new Error("Seçilen dosya .har veya .json uzantılı olmalıdır.");
        }

        const text = await this.#readFileAsText(file);
        
        let json;
        try {
            json = JSON.parse(text);
        } catch (e) {
            throw new Error("Dosya içeriği geçerli bir JSON formatında değil.");
        }

        return this.#validateAndNormalizeHar(json, file);
    }

    /**
     * Asynchronously reads file content as text.
     * @param {File} file 
     * @returns {Promise<string>}
     */
    #readFileAsText(file) {
        return new Promise((resolve, reject) => {
            const reader = new FileReader();
            reader.onload = (e) => resolve(e.target.result);
            reader.onerror = () => reject(new Error("Dosya okunurken sistemsel bir hata oluştu."));
            reader.readAsText(file);
        });
    }

    /**
     * Validates structural requirements of HAR format.
     * @param {Object} json 
     * @param {File} file 
     * @returns {Object} Normalized HAR model
     */
    #validateAndNormalizeHar(json, file) {
        if (!json || typeof json !== 'object') {
            throw new Error("HAR dosyası geçersiz bir JSON nesnesidir.");
        }

        const log = json.log;
        if (!log) {
            throw new Error("HAR formatı geçersiz: 'log' anahtarı bulunamadı.");
        }

        if (!Array.isArray(log.entries)) {
            throw new Error("HAR formatı geçersiz: 'log.entries' dizisi bulunamadı.");
        }

        if (log.entries.length === 0) {
            throw new Error("HAR dosyası boş: Hiçbir ağ isteği (entries) barındırmıyor.");
        }

        return {
            fileName: file.name,
            fileSize: file.size,
            version: log.version || '1.2',
            creator: log.creator || { name: 'Bilinmeyen Tarayıcı/Araç', version: '' },
            browser: log.browser || null,
            pages: log.pages || [],
            entries: log.entries,
            rawLog: log
        };
    }
}
