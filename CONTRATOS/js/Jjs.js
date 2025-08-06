     let selectedContract = '';

        function selectContract(type) {
            // Remove active class from all buttons
            document.querySelectorAll('.contract-btn').forEach(btn => {
                btn.classList.remove('active');
            });
            
            // Hide all contract editors
            document.querySelectorAll('.contract-editor').forEach(editor => {
                editor.classList.remove('active');
            });
            
            // Add active class to selected button
            event.target.classList.add('active');
            
            // Show selected contract editor
            document.getElementById(type).classList.add('active');
            
            selectedContract = type;
        }

        function clearFields(contractType) {
            const textContainer = document.getElementById(contractType + '-text');
            const editableFields = textContainer.querySelectorAll('.editable-field');
            
            editableFields.forEach(field => {
                const originalText = field.textContent;
                if (originalText.startsWith('[') && originalText.endsWith(']')) {
                    field.textContent = originalText;
                } else {
                    // Reset to placeholder text based on content
                    if (field.textContent.includes('QUALIFICAÇÃO DA EMPRESA')) {
                        field.textContent = '[QUALIFICAÇÃO DA EMPRESA VENDEDORA]';
                    } else if (field.textContent.includes('QUALIFICAÇÃO DO COMPRADOR')) {
                        field.textContent = '[QUALIFICAÇÃO DO COMPRADOR]';
                    } else {
                        // Generic reset - try to maintain original placeholder
                        const placeholders = {
                            'alienacao': {
                                0: '[QUALIFICAÇÃO DA EMPRESA VENDEDORA]',
                                1: '[QUALIFICAÇÃO DO COMPRADOR]',
                                2: '[DESCRIÇÃO DO IMÓVEL]',
                                3: '[LOCALIZAÇÃO E ENDEREÇO DO IMÓVEL]',
                                4: '[VALOR DA VENDA]',
                                5: '[VALOR DO SINAL]',
                                6: '[DESCRIÇÃO DO PAGAMENTO DO SINAL]',
                                7: '[VALOR DO SALDO DEVEDOR]',
                                8: '[DESCRIÇÃO DO SALDO DEVEDOR]',
                                9: '[ÍNDICE DE CORREÇÃO]',
                                10: '[LOCAL]',
                                11: '[DATA DO CONTRATO]',
                                12: '[NOME DA EMPRESA]',
                                13: '[NOME DO ARREMATANTE]',
                                14: '[CPF DO ARREMATANTE]'
                            }
                        };
                        
                        // Find field index and reset
                        const allFields = Array.from(editableFields);
                        const fieldIndex = allFields.indexOf(field);
                        if (placeholders[contractType] && placeholders[contractType][fieldIndex]) {
                            field.textContent = placeholders[contractType][fieldIndex];
                        }
                    }
                }
            });
        }

        function generatePDF(contractType) {
            const { jsPDF } = window.jspdf;
            const doc = new jsPDF();
            
            // Get contract text
            const textContainer = document.getElementById(contractType + '-text');
            let contractText = textContainer.innerText;
            
            // Configure PDF
            doc.setFont('helvetica');
            doc.setFontSize(12);
            
            // Add title
            const titles = {
                'adjudicacao': 'PROCURAÇÃO - CARTORIO',
                'promessa': 'PROCURAÇÃO - PREFEITURA',
                'quitacao': 'TERMO DE QUITAÇÃO'
            };
            
            doc.setFontSize(14);
            doc.setFont('helvetica', 'bold');
            doc.text(titles[contractType], 20, 20);
            
            // Add contract content
            doc.setFontSize(11);
            doc.setFont('helvetica', 'normal');
            
            // Split text into lines that fit the page
            const splitText = doc.splitTextToSize(contractText, 170);
            let yPosition = 40;
            
            splitText.forEach(line => {
                if (yPosition > 270) {
                    doc.addPage();
                    yPosition = 20;
                }
                doc.text(line, 20, yPosition);
                yPosition += 6;
            });
            
            // Save PDF
            const fileName = `${titles[contractType].toLowerCase().replace(/\s+/g, '_')}_${new Date().toISOString().split('T')[0]}.pdf`;
            doc.save(fileName);
        }

        // Add event listeners for better UX
        document.addEventListener('DOMContentLoaded', function() {
            // Auto-select text when clicking on editable fields
            document.addEventListener('click', function(e) {
                if (e.target.classList.contains('editable-field')) {
                    const range = document.createRange();
                    range.selectNodeContents(e.target);
                    const selection = window.getSelection();
                    selection.removeAllRanges();
                    selection.addRange(range);
                }
            });
            
            // Prevent line breaks in editable fields
            document.addEventListener('keydown', function(e) {
                if (e.target.classList.contains('editable-field') && e.key === 'Enter') {
                    e.preventDefault();
                }
            });
        });
    