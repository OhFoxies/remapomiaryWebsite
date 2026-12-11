# RemaPomiary — Portal Internetowy (React)

Oficjalna strona internetowa, sklep z licencjami oraz panel klienta i administratora dla aplikacji **RemaPomiary** (aplikacja przeznaczona **wyłącznie na tablety Android**, wspierająca elektryków i osoby wykonujące pomiary w mieszkaniach w dużych blokach).

---

## Funkcjonalności aplikacji

### 1. Część publiczna
- **Strona główna (`/`):** prezentacja aplikacji na tablet Android (wymagania sprzętowe — brak obsługi telefonów, praca offline z odświeżeniem raz na 30 dni, 8 kluczowych zalet aplikacji), aktualne pakiety dożywotnich licencji pobierane z API oraz najnowsze aktualizacje aplikacji.
- **Przykładowe protokoły (`/przykladowe-protokoly`):** podgląd wygenerowanych plików PDF w realistycznych ramkach tabletu bezpośrednio w przeglądarce oraz możliwość ich otwarcia lub pobrania.
- **Aktualizacje aplikacji (`/news`, `/news/:id`):** lista i szczegóły opublikowanych zmian oraz nowości w aplikacji tabletowej.
- **Rejestracja, logowanie i odzyskiwanie hasła (`/register`, `/login`, `/forgot-password`, `/reset-password`):** rejestracja z utworzeniem firmy, weryfikacja kodem lub linkiem e-mailowym (`/registration/verify/:linkToken`), logowanie i reset hasła.

### 2. Panel użytkownika (`/app`)
- **Licencje (`/app` — zakładka domyślna):** podgląd własnych dożywotnich licencji z filtrowaniem po jednym z 3 statusów (**Wolna**, **Zajęta**, **Wymaga odświeżenia**), informacją o przypisanym tablecie oraz terminem kolejnego 30-dniowego odświeżenia online.
- **Dane (`/app/dane`):** edycja własnego loginu i adresu e-mail, zmiana hasła, wylogowanie ze wszystkich urządzeń oraz podgląd danych firmy (tylko do odczytu — edycja danych firmy wyłącznie przez administratora).
- **Zamówienia (`/app/orders`, `/app/orders/:id`):** lista złożonych zamówień, statusy, szczegóły zakupionych pozycji, okno z danymi do przelewu tradycyjnego oraz anulowanie nieopłaconego zamówienia.
- **Sklep (`/app/shop`):** wybór pakietów licencyjnych i ilości, walidacja kodów rabatowych, złożenie zamówienia oraz natychmiastowe wyświetlenie potwierdzenia wraz z danymi do przelewu.
- **Pobierz aplikację (`/app/download`):** pobranie pliku instalacyjnego `.apk` bezpośrednio z serwera (z autoryzacją JWT) wraz z krótką instrukcją instalacji na tablecie Android.
- **Pomoc — zgłoszenia (`/app/tickets`):** tworzenie ticketów wsparcia technicznego, prowadzenie korespondencji z administratorem i zamykanie zgłoszeń.
- **Aktualizacje aplikacji (`/app/updates`):** przeglądanie komunikatów o aktualizacjach aplikacji po zalogowaniu.

### 3. Panel administratora (`/admin`)
- **Dashboard (`/admin`):** statystyki użytkowników, firm, licencji, zamówień oczekujących na obsługę, zgłoszeń oraz ostatnich aktualizacji.
- **Zarządzanie użytkownikami i firmami (`/admin/users`, `/admin/companies`):** wyszukiwanie, edycja kont, ról (`user`/`admin`) oraz danych firm, aktywacja i dezaktywacja kont.
- **Zarządzanie zamówieniami (`/admin/orders`):** filtrowanie, potwierdzanie opłacenia (atomowo generuje dożywotnie licencje na koncie klienta) oraz anulowanie zamówień.
- **Zarządzanie licencjami (`/admin/licenses`):** wyszukiwanie, ręczne przyznawanie, zwalnianie lub zmiana przypisanego urządzenia, przenoszenie pomiędzy użytkownikami, odbieranie i podgląd historii audytowej.
- **Produkty, kody rabatowe, aktualizacje, zgłoszenia i e-maile:** pełna obsługa oferty sklepu (`/admin/products`), kodów rabatowych (`/admin/discounts`), publikowania aktualizacji aplikacji (`/admin/news`), obsługi ticketów (`/admin/tickets`) oraz dziennika i ponawiania wysyłki e-maili (`/admin/emails`). Krytyczne operacje wymagają potwierdzenia w oknie `ConfirmModal`.

---

