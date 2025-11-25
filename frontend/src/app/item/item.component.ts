import { Component, OnInit } from '@angular/core';
import { ItemService } from '../item.service';
import { PDFDocument, rgb } from 'pdf-lib';
import * as XLSX from 'xlsx';

declare var bootstrap: any; // Necesario para activar el modal si usas Bootstrap 5

@Component({
  selector: 'app-item',
  templateUrl: './item.component.html',
  styleUrls: ['./item.component.css']
})
export class ItemComponent implements OnInit {
  items: any[] = [];
  filteredItems: any[] = [];
  currentItem: any = {};
  searchTerm: string = '';
  sortField: string = 'title';
  sortOrder: 'ascendente' | 'descendente' = 'ascendente';

  private modalInstance: any; // Para manejar la instancia del modal

  constructor(private itemService: ItemService) { }

  ngOnInit(): void {
    this.getItems();
    // Configuración del modal
    this.modalInstance = new bootstrap.Modal(document.getElementById('movieModal'), {});
  }

  getItems(): void {
    this.itemService.getItems()
      .subscribe((items) => {
        this.items = items;
        this.filterItems();
      });
  }

  filterItems(): void {
    this.filteredItems = this.items.filter(item => 
      item.title.toLowerCase().includes(this.searchTerm.toLowerCase()) ||
      item.genre.toLowerCase().includes(this.searchTerm.toLowerCase())
    );
    this.sortItems();
  }

  sortItems(): void {
    this.filteredItems.sort((a, b) => {
      const valueA = a[this.sortField];
      const valueB = b[this.sortField];
      if (valueA < valueB) return this.sortOrder === 'ascendente' ? -1 : 1;
      if (valueA > valueB) return this.sortOrder === 'ascendente' ? 1 : -1;
      return 0;
    });
  }

  toggleSortOrder(): void {
    this.sortOrder = this.sortOrder === 'ascendente' ? 'descendente' : 'ascendente';
    this.sortItems();
  }

  onFileSelected(event: Event): void {
    const file = (event.target as HTMLInputElement).files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = () => {
        this.currentItem.imageUrl = reader.result as string;
      };
      reader.readAsDataURL(file);
    }
  }

  getItemById(id: string): void {
    this.itemService.getItemById(id)
      .subscribe((item) => {
        this.currentItem = item;
      });
  }

  createItem(item: any): void {
    this.itemService.createItem(item)
      .subscribe(() => {
        alert('Película creada con éxito.');
        this.getItems();
        this.closeModal();
        this.currentItem = {};
      });
  }

  updateItem(id: string, item: any): void {
    this.itemService.updateItem(id, item)
      .subscribe(() => {
        alert('Película actualizada con éxito.');
        this.getItems();
        this.closeModal();
        this.currentItem = {};
      });
  }

  deleteItem(id: string): void {
    if (confirm('¿Estás seguro de que deseas eliminar esta película?')) {
      this.itemService.deleteItem(id)
        .subscribe(() => {
          alert('Película eliminada con éxito.');
          this.getItems();
        });
    }
  }

  openModal(): void {
    this.currentItem = {}; // Resetea el formulario para agregar una nueva película
    this.modalInstance.show();
  }

  editItem(id: string): void {
    this.getItemById(id);
    this.modalInstance.show(); // Abre el modal con los datos cargados
  }

  closeModal(): void {
    this.modalInstance.hide();
  }

  async generarPDF() {
    const pdfDoc = await PDFDocument.create();
    let page = pdfDoc.addPage([600, 800]);
  
    // Dibujar el fondo de color sólido
    page.drawRectangle({
      x: 0,
      y: 0,
      width: 600,
      height: 800,
      color: rgb(0.95, 0.95, 0.95), // Color gris claro
    });

    // Encabezado principal
    page.drawText('Informe de Películas', {
      x: 200,
      y: 750,
      size: 24,
      color: rgb(0.1, 0.1, 0.1), // Color azul
    });
  
    let y = 700;
    const cardMargin = 30; // Espacio entre tarjetas
    const imgWidth = 130;
    const imgHeight = 80;
    const imgOffset = 420; // Espacio para la imagen y margen derecho de la tarjeta
    const textXOffset = 50;
  
    function wrapText(text: string, maxChars: number): string[] {
      const lines: string[] = [];
      let start = 0;
    
      while (start < text.length) {
        lines.push(text.substring(start, start + maxChars));
        start += maxChars;
      }
    
      return lines;
    }
  
    for (const [index, movie] of this.filteredItems.entries()) {
      if (y < 100) { // Añadir una nueva página si se alcanza el final
        page = pdfDoc.addPage([600, 800]);
        y = 700;
      }
  
      // Título
      page.drawText(`${index + 1}. ${movie.title}`, {
        x: textXOffset,
        y: y,
        size: 16,
        color: rgb(0.1, 0.1, 0.1), // Negro suave
      });
      y -= 20;
  
      // Género
      page.drawText(`Género: ${movie.genre}`, {
        x: textXOffset,
        y: y,
        size: 12,
        color: rgb(0.3, 0.3, 0.3), // Gris oscuro
      });
      y -= 15;
  
      // Director
      page.drawText(`Director: ${movie.director}`, {
        x: textXOffset,
        y: y,
        size: 12,
        color: rgb(0.3, 0.3, 0.3),
      });
      y -= 15;
  
      // Año de estreno
      page.drawText(`Año de estreno: ${movie.releaseYear}`, {
        x: textXOffset,
        y: y,
        size: 12,
        color: rgb(0.3, 0.3, 0.3),
      });
      y -= 20;
  
      // Descripción con salto de línea automático
      const descriptionLines = wrapText(movie.description, 60); // Limita a 50 caracteres por línea
      descriptionLines.forEach(line => {
        page.drawText(line, {
          x: textXOffset,
          y: y,
          size: 12,
          color: rgb(0.3, 0.3, 0.3),
        });
        y -= 15; // Espacio entre líneas de descripción
      });
      y -= 10; // Espacio extra tras la descripción
  
      // Dibujar imagen si está disponible (a la derecha)
      if (movie.imageUrl) {
        try {
          const imageBytes = await fetch(movie.imageUrl).then(res => res.arrayBuffer());
          const image = movie.imageUrl.endsWith('.png') || movie.imageUrl.endsWith('.jpeg')
            ? await pdfDoc.embedPng(imageBytes)
            : await pdfDoc.embedJpg(imageBytes);
  
          page.drawImage(image, {
            x: imgOffset, // Posiciona la imagen a la derecha
            y: y + 120 - imgHeight, // Alineación vertical con el texto
            width: imgWidth,
            height: imgHeight,
          });
        } catch (error) {
          console.error('Error al cargar la imagen:', error);
        }
      }
  
      // Línea separadora
      page.drawLine({
        start: { x: 50, y: y },
        end: { x: 550, y: y },
        thickness: 0.5,
        color: rgb(0.7, 0.7, 0.7), // Gris claro
      });
      y -= cardMargin;
    }
  
    // Guardar y abrir el PDF
    const pdfBytes = await pdfDoc.save();
    const blob = new Blob([pdfBytes], { type: 'application/pdf' });
    const url = URL.createObjectURL(blob);
    window.open(url);
  }

  async generarExcel() {
    const data = this.filteredItems.map((movie, index) => ({
      "Número": index + 1,
      "Título": movie.title,
      "Género": movie.genre,
      "Director": movie.director,
      "Año de estreno": movie.releaseYear,
      "Descripción": movie.description,
    }));
  
    // Crear un libro de trabajo y una hoja
    const worksheet = XLSX.utils.json_to_sheet(data);
    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, "Informe");
  
    // Generar el archivo Excel y descargarlo
    const excelBuffer = XLSX.write(workbook, { bookType: 'xlsx', type: 'array' });
    const blob = new Blob([excelBuffer], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = "Informe_Peliculas.xlsx";
    link.click();
  }

  generarCSV() {
    const rows = [
      ["Número", "Título", "Género", "Director", "Año de estreno", "Descripción"],
      ...this.filteredItems.map((movie, index) => [
        index + 1,
        movie.title,
        movie.genre,
        movie.director,
        movie.releaseYear,
        movie.description
      ])
    ];
  
    // Convertir el arreglo de filas en un string CSV
    const csvContent = rows.map(e => e.join(",")).join("\n");
  
    // Crear y descargar el archivo CSV
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = "Informe_Peliculas.csv";
    link.click();
  }
}
